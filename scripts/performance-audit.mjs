// Local lab measurements only. Never contacts partner or analytics sites.
import {createServer} from 'node:http';
import {readFile,stat,readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href);
const root=resolve('dist');
const pages=['/','/comparatifs/meilleure-assurance-voyage','/guides/securite','/comparatifs/meilleure-carte-bancaire-voyage','/destinations/thailande'];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try{
 const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let file=resolve(root,'.'+p);
 if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403).end();return;}
 if(pages.includes(p))file=resolve(root,'index.html');
 if(!(await stat(file)).isFile())throw Error('not a file');
 const data=await readFile(file);const type=mime[extname(file)]||'application/octet-stream';
 if(/text|javascript/.test(type)&&req.headers['accept-encoding']?.includes('gzip')){res.writeHead(200,{'Content-Type':type,'Content-Encoding':'gzip'});res.end(gzipSync(data));}else{res.writeHead(200,{'Content-Type':type});res.end(data);}
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const rows=[];let browser;
try{
 browser=await chromium.launch();
 for(const path of pages){
  for(const mode of ['spa','prerender']){
   // Serve the validated snapshot at the canonical path for the second measurement.
   const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'fr-FR'});
   await context.route('**/*',async r=>{
    if(!r.request().url().startsWith(origin+'/'))return r.abort();
    if(mode==='prerender'&&r.request().isNavigationRequest()&&new URL(r.request().url()).pathname===path){
     const file=resolve(root,'_prerender',path==='/'?'home.html':'.'+path+'.html');
     return r.fulfill({contentType:'text/html; charset=utf-8',body:await readFile(file)});
    }
    return r.continue();
   });
   await context.addInitScript(()=>{
    window.__perf={lcp:0,cls:0,longTasks:0,blockingMs:0,interaction:0};
    let session=0,first=0,last=0;
    for(const [type,cb] of [
      ['largest-contentful-paint',e=>{window.__perf.lcp=e.startTime;}],
      ['layout-shift',e=>{if(e.hadRecentInput)return;if(e.startTime-last>1000||e.startTime-first>5000){session=0;first=e.startTime;}session+=e.value;last=e.startTime;window.__perf.cls=Math.max(window.__perf.cls,session);}],
      ['longtask',e=>{window.__perf.longTasks++;window.__perf.blockingMs+=Math.max(0,e.duration-50);}],
      ['event',e=>{if(e.interactionId)window.__perf.interaction=Math.max(window.__perf.interaction,e.duration);}]
    ])try{new PerformanceObserver(list=>list.getEntries().forEach(cb)).observe({type,buffered:true,...(type==='event'?{durationThreshold:16}:{})});}catch{}
   });
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const cdp=await context.newCDPSession(page);
   await cdp.send('Network.enable');
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await page.goto(origin+path,{waitUntil:'load',timeout:60000});
   await page.waitForFunction(()=>document.querySelector('#root h1')&&document.querySelector('#root').innerText.length>500,{},{timeout:30000});
   await page.waitForTimeout(1500);
   await page.getByRole('button',{name:'Refuser',exact:true}).click({timeout:15000});
   await page.waitForTimeout(500);
   const metrics=await page.evaluate(()=>{
    const resources=performance.getEntriesByType('resource');const nav=performance.getEntriesByType('navigation')[0];
    const totals={js:0,css:0,images:0,total:0};
    for(const r of resources){const bytes=r.transferSize||0;totals.total+=bytes;if(/\.js(?:\?|$)/.test(r.name))totals.js+=bytes;else if(/\.css(?:\?|$)/.test(r.name))totals.css+=bytes;else if(/\.(webp|jpg|jpeg|png|avif|svg)(?:\?|$)/i.test(r.name))totals.images+=bytes;}
    return {...window.__perf,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,ttfb:nav?.responseStart??null,resources:totals,overflow:document.documentElement.scrollWidth>innerWidth+2};
   });
   const row={path,mode,...metrics,errors};rows.push(row);console.log('PERF '+JSON.stringify(row));await context.close();
  }
 }
 const files=await readdir(resolve(root,'assets'));const sizes=[];
 for(const file of files){const s=await stat(resolve(root,'assets',file));sizes.push({file,bytes:s.size});}
 sizes.sort((a,b)=>b.bytes-a.bytes);
 await mkdir('.seo-pilot',{recursive:true});await writeFile('.seo-pilot/performance.json',JSON.stringify({profile:{viewport:'390x844',cpu:4,latencyMs:150,downloadBytesPerSecond:200000,externalRequests:'blocked'},measurements:rows,largestAssets:sizes.slice(0,30)},null,2));
 if(rows.some(r=>r.overflow||r.errors.length))throw Error('Performance browser regression');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
