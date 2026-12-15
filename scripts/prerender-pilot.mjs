// Experimental snapshots only: never modifies dist or hosting configuration.
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { resolve, extname, dirname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href);
const root=resolve('dist');
const pages=['/','/comparatifs/meilleure-assurance-voyage','/guides/securite','/comparatifs/meilleure-carte-bancaire-voyage','/destinations/thailande'];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try {
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file=resolve(root,'.'+pathname);
  if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403).end();return;}
  if(pages.includes(pathname))file=resolve(root,'index.html');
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
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+path,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#root h1')&&document.querySelector('#root').innerText.length>500,{},{timeout:30000});
  await page.waitForFunction(expected=>document.querySelector('link[rel=canonical]')?.href===expected,'https://www.cap-sur-le-monde.com'+path,{timeout:15000});
  const result=await page.evaluate(()=>{
   const root=document.querySelector('#root');
   const links=[...root.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'));
   const clone=document.documentElement.cloneNode(true);
   // Remove only the consent overlay: live React presents it on first visit.
   clone.querySelectorAll('section[aria-label="Préférences de confidentialité"]').forEach(n=>n.remove());
   clone.querySelectorAll('script:not([type="application/ld+json"])').forEach(n=>{if(!n.getAttribute('src')?.startsWith('/assets/'))n.remove();});
   return {html:'<!doctype html>\n'+clone.outerHTML,title:document.title,h1:root.querySelector('h1').innerText,links,canonical:document.querySelector('link[rel=canonical]').href,textLength:root.innerText.length};
  });
  assert.equal(errors.length,0,errors.join('; '));
  assert.ok(result.title&&result.h1&&result.textLength>500);
  assert.ok(!/googletagmanager|adsbygoogle/.test(result.html));
  const target=resolve('.seo-pilot','.'+path,'index.html');
  await mkdir(dirname(target),{recursive:true});await writeFile(target,result.html);
  console.log(JSON.stringify({path,title:result.title,h1:result.h1,canonical:result.canonical,links:result.links.length,characters:result.textLength,bytes:Buffer.byteLength(result.html)}));
  await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
