// Pilot integration is opt-in; preserve the original SPA shell for other routes.
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { resolve, extname, dirname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href);
const root=resolve('dist');
const integrate=process.argv.includes('--integrate');
const snapshots=new Map();
let serveSnapshots=false;
const manifest=JSON.parse(await readFile('scripts/routes-manifest.json','utf8'));
const commercial=["/","/comparatifs/meilleure-assurance-voyage","/guides/securite","/comparatifs/meilleure-carte-bancaire-voyage","/destinations/thailande","/blog/assurance-voyage-japon","/blog/internet-esim-japon","/blog/meilleures-activites-kyoto","/blog/meilleures-activites-tokyo","/blog/meilleures-choses-a-faire-bangkok","/blog/meilleures-choses-a-faire-barcelone","/blog/meilleures-choses-a-faire-paris","/blog/meilleures-choses-a-faire-rome","/blog/meilleures-choses-a-faire-tokyo","/blog/meilleurs-hotels-kyoto","/blog/meilleurs-hotels-tokyo","/blog/prix-hotels-japon","/bons-plans/cartes-sim","/bons-plans/hebergement","/bons-plans/vols","/comparatifs/meilleur-adaptateur-universel","/comparatifs/meilleur-equipement-tech-voyage","/comparatifs/meilleur-oreiller-voyage","/comparatifs/meilleur-sac-a-dos-cabine","/comparatifs/meilleur-vpn-voyage","/comparatifs/meilleure-assurance-voyage-japon","/comparatifs/meilleure-batterie-externe-voyage","/comparatifs/meilleure-esim-internationale","/comparatifs/meilleure-esim-japon","/comparatifs/meilleure-location-voiture-etranger","/comparatifs/meilleure-valise-cabine","/comparatifs/meilleurs-accessoires-voyage","/comparatifs/meilleurs-vetements-voyage","/equipement-voyage","/guides/meilleurs-sites-reserver-voyage","/guides/que-mettre-valise","/guides/vol","/premium","/preparer-voyage","/ressources-voyage"];
const knownRoutes=new Set(manifest.routes);
const baseline=JSON.parse(await readFile('scripts/sitemap-baseline.json','utf8'));
const urls=Array.isArray(baseline)?baseline:baseline.urls;
const indexed=urls.map(u=>new URL(u,'https://www.cap-sur-le-monde.com').pathname);
const groups={
 commercial,
 guides:indexed.filter(p=>!commercial.includes(p)&&(/^\/(guides|ressources|ressources-gratuites)(\/|$)/.test(p))),
 destinations:indexed.filter(p=>!commercial.includes(p)&&(/^\/destinations(\/|$)/.test(p)||['/afrique','/amerique','/europe'].includes(p))),
 articles:indexed.filter(p=>!commercial.includes(p)&&p.startsWith('/blog/')),
};
groups.other=indexed.filter(p=>!Object.values(groups).flat().includes(p));
const selected=process.env.SEO_LOT||'commercial';
const pages=selected==='all'?[...new Set(Object.values(groups).flat())]:groups[selected];
assert.ok(pages?.length,'Unknown or empty lot '+selected);
assert.equal(new Set(Object.values(groups).flat()).size,new Set(indexed).size,'Incomplete lot coverage');
console.log('LOT '+selected+' '+pages.length+' routes');
const failures=[];
const brokenLinks=new Set();
for(const path of pages)assert.ok(knownRoutes.has(path),'Unknown route '+path);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try {
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file=resolve(root,'.'+pathname);
  if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403).end();return;}
  if(knownRoutes.has(pathname)){
   if(serveSnapshots&&snapshots.has(pathname)){res.writeHead(200,{'Content-Type':mime['.html']});res.end(snapshots.get(pathname).html);return;}
   file=resolve(root,'index.html');
  }
  if(!(await stat(file)).isFile())throw Error('not a file');
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({locale:'fr-FR',viewport:{width:1366,height:900}});
 await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 for(const path of pages){
  const page=await context.newPage();
  try{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+path,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#root h1')&&document.querySelector('#root').innerText.length>500,{},{timeout:30000});
  await page.waitForFunction(expected=>document.querySelector('link[rel=canonical]')?.href===expected,'https://www.cap-sur-le-monde.com'+path,{timeout:15000});
  const result=await page.evaluate(()=>{
   const root=document.querySelector('#root');
   const links=[...root.querySelectorAll('a[href]')].filter(a=>!a.closest('section[aria-label="Préférences de confidentialité"]')).map(a=>a.getAttribute('href'));
   const main=root.querySelector('main')||root;
   const description=document.querySelector('meta[name=description]')?.content||'';
   const robots=document.querySelector('meta[name=robots]')?.content||'';
   const external=[...main.querySelectorAll('a[href]')].map(a=>({href:a.getAttribute('href'),rel:a.getAttribute('rel')||''})).filter(a=>/^https?:/.test(a.href));
   const clone=document.documentElement.cloneNode(true);
   // Remove only the consent overlay: live React presents it on first visit.
   clone.querySelectorAll('section[aria-label="Préférences de confidentialité"]').forEach(n=>n.remove());
   clone.querySelectorAll('script:not([type="application/ld+json"])').forEach(n=>{if(!n.getAttribute('src')?.startsWith('/assets/'))n.remove();});
   clone.querySelectorAll('noscript').forEach(n=>n.remove());
   clone.querySelector('#root').setAttribute('data-prerendered','true');
   return {html:'<!doctype html>\n'+clone.outerHTML,title:document.title,h1:root.querySelector('h1').innerText,links,external,description,robots,canonical:document.querySelector('link[rel=canonical]').href,textLength:root.innerText.length};
  });
  assert.equal(errors.length,0,errors.join('; '));
  assert.ok(result.title&&result.h1&&result.textLength>500);
  assert.ok(!/googletagmanager|adsbygoogle/.test(result.html));
  assert.ok(result.description.trim(),'missing meta description '+path);
  assert.ok(!/noindex/i.test(result.robots),'unexpected noindex '+path);
  for(const href of result.links){
   const url=new URL(href,origin+path);
   if(url.origin===origin&&url.pathname!=='/'&&!knownRoutes.has(url.pathname.replace(/\/$/,''))&&!manifest.redirects.some(r=>r.source===url.pathname)&&!url.pathname.startsWith('/assets/')&&!/\.[a-z0-9]+$/i.test(url.pathname)){const item=path+' -> '+url.pathname;brokenLinks.add(item);console.log('LINK REVIEW '+item);}
  }
  snapshots.set(path,result);
  const target=resolve('.seo-pilot','.'+path,'index.html');
  await mkdir(dirname(target),{recursive:true});await writeFile(target,result.html);
  console.log(JSON.stringify({path,title:result.title,h1:result.h1,canonical:result.canonical,links:result.links.length,characters:result.textLength,bytes:Buffer.byteLength(result.html)}));
  }catch(e){failures.push({path,phase:'render',error:String(e)});console.error('RENDER FAIL '+path+' '+e.message);}
  finally{await page.close();}
 }
 serveSnapshots=true;
 for(const path of pages){
  const expected=snapshots.get(path);
  if(!expected)continue;
  let offline,mobile;
  try{
  offline=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
  await offline.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const staticPage=await offline.newPage();
  assert.equal((await staticPage.goto(origin+path)).status(),200);
  assert.equal(await staticPage.locator('#root h1').first().innerText(),expected.h1);
  assert.equal(await staticPage.locator('link[rel=canonical]').getAttribute('href'),expected.canonical);
  assert.ok((await staticPage.locator('#root').innerText()).length>500);
  const staticLinks=await staticPage.locator('#root a[href]').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
  for(const href of expected.links)assert.ok(staticLinks.includes(href),'missing static link '+href);
  await offline.close();
  mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
  await mobile.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const live=await mobile.newPage();const errors=[];live.on('pageerror',e=>errors.push(e.message));
  await live.goto(origin+path,{waitUntil:'domcontentloaded'});
  await live.getByRole('button',{name:'Refuser',exact:true}).click({timeout:30000});
  await live.waitForFunction(()=>document.querySelector('#root h1')&&document.querySelector('#root').innerText.length>500);
  assert.equal(await live.locator('#root h1').first().innerText(),expected.h1);
  const actual=await live.evaluate(()=>{const root=document.querySelector('#root');const main=root.querySelector('main')||root;return {external:[...main.querySelectorAll('a[href]')].map(a=>({href:a.getAttribute('href'),rel:a.getAttribute('rel')||''})).filter(a=>/^https?:/.test(a.href)),overflow:document.documentElement.scrollWidth>innerWidth+2};});
  assert.deepEqual(actual.external,expected.external,'external link or rel mismatch '+path);
  assert.ok(!actual.overflow,'horizontal overflow '+path);
  const faq=live.locator('button[aria-expanded="false"][data-state="closed"]').first();
  if(await faq.count()&&await faq.isVisible()){await faq.click();await live.waitForFunction(()=>document.querySelector('button[aria-expanded="true"][data-state="open"]')!==null,{}, {timeout:5000});}
  // Exercise an actual internal navigation, without contacting partner sites.
  const anchors=live.locator('#root a[href]:visible');
  let navigation=null;
  for(let i=0;i<await anchors.count();i++){
   const a=anchors.nth(i);const href=await a.getAttribute('href');
   if(!href||href==='/'||href===path||!knownRoutes.has(href)||await a.getAttribute('target')==='_blank')continue;
   navigation=href;
   await a.click({timeout:15000});
   await live.waitForURL(u=>u.pathname===navigation,{timeout:15000});
   await live.waitForFunction(()=>document.querySelector('#root h1')&&document.querySelector('#root').innerText.length>100);
   console.log('NAV PASS '+path+' -> '+navigation);
   break;
  }
  assert.ok(navigation,'No visible internal navigation link '+path);
  assert.equal(errors.length,0,errors.join('; '));
  console.log('PILOT PASS '+path+' static HTML, mobile, refusal, external links; FAQ tested if present');
  }catch(e){failures.push({path,phase:'browser',error:String(e)});console.error('BROWSER FAIL '+path+' '+e.message);snapshots.delete(path);}
  finally{await offline?.close();await mobile?.close();}
 }
 if(integrate){
  // Separate output: the normal index.html stays the SPA fallback.
  for(const [path,result] of snapshots){
   const target=resolve(root,'_prerender',path==='/'?'home.html':'.'+path+'.html');
   await mkdir(dirname(target),{recursive:true});await writeFile(target,result.html);
  }
  const config=JSON.parse(await readFile('vercel.json','utf8'));
  for(const rule of config.rewrites)if(snapshots.has(rule.source))rule.destination='/_prerender/'+(rule.source==='/'?'home.html':rule.source.slice(1)+'.html');
  // Output configuration is isolated from the normal production configuration.
  await writeFile('.seo-pilot/vercel.pilot.json',JSON.stringify(config,null,2)+'\n');
  await writeFile('.seo-pilot/README.txt','Experimental Vercel rewrite map; not activated. SPA fallback retained.\n');
 }
 await mkdir('.seo-pilot',{recursive:true});
 await writeFile('.seo-pilot/report.json',JSON.stringify({lot:selected,total:pages.length,passed:snapshots.size,failures,brokenLinks:[...brokenLinks]},null,2));
 assert.equal(failures.length,0,'Failed pages: '+failures.length);
}finally{await browser?.close();await new Promise(r=>server.close(r));}
