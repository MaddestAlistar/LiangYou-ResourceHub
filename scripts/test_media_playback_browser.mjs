// Browser regression tests use real DOM events with deterministic media and API fixtures.
// They do not claim to test third-party stream availability or physical iOS playback.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
const modules=process.env.PLAYWRIGHT_NODE_MODULES||process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES;
const require=createRequire(modules?path.join(modules,'entry.js'):import.meta.url);
const {chromium}=require('playwright');
const script=await readFile(new URL('../media-title-playback.js',import.meta.url),'utf8');
const css=await readFile(new URL('../media-title-playback.css',import.meta.url),'utf8');
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
let cases=0;
const check=name=>{cases++;console.log('PASS',name);};
async function fixture({progressive=false,remembered=false}={}){
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage(),errors=[],requests=[];let titleCalls=0;
 page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install();
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.host==='playback.test')return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="zh-CN"><head><style>body{margin:0;background:#080c14;color:white;font-family:sans-serif}dialog{width:calc(100% - 24px);max-width:740px;box-sizing:border-box;background:#0b1422;color:white;border:0;padding:8px}dialog::backdrop{background:#0009}${css}</style></head><body><div id="media"><dialog id="media-dialog"><div class="mi-toolkit"><div class="mtk-details"></div></div></dialog></div></body></html>`});
  if(u.host.endsWith('workers.dev')){
   requests.push(u);
   const common={ok:true,kind:'tv',workId:'imdb-tt1234567',tmdbId:null,season:1};
   let body;
   if(u.pathname.includes('/api/title/')){titleCalls++;body={...common,status:'matched',episodes:progressive&&titleCalls===1?[1]:[1,2,3],seasons:[],complete:!progressive||titleCalls>1,retryAfterMs:2500};}
   else if(u.pathname.includes('/api/skip/'))body={...common,status:'ready',episode:Number(u.searchParams.get('episode')),segments:[{type:'intro',start:0,end:60}]};
   else body={...common,status:'ready',episode:Number(u.searchParams.get('episode')),media:{url:`https://stream.test/${u.searchParams.get('episode')}.mp4`,format:'mp4',cors:true,sourceKey:u.searchParams.has('skip')?'aggregate:zuida':'aggregate:wolong'}};
   return route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(body)});
  }
  return route.abort();
 });
 await page.goto('https://playback.test/');
 await page.evaluate(({remembered})=>{
  const P=HTMLMediaElement.prototype;
  Object.defineProperties(P,{
   src:{configurable:true,get(){return this.__src||'';},set(v){this.__src=v;}},
   duration:{configurable:true,get(){return this.__duration||3600;}},
   currentTime:{configurable:true,get(){return this.__time||0;},set(v){this.__time=v;}},
   readyState:{configurable:true,get(){return this.__ready??4;}},
   paused:{configurable:true,get(){return this.__paused!==false;}},
   seeking:{configurable:true,get(){return this.__seeking===true;}}
  });
  P.load=function(){queueMicrotask(()=>this.dispatchEvent(new Event('loadedmetadata')));};
  P.play=function(){this.__paused=false;this.dispatchEvent(new Event('play'));queueMicrotask(()=>this.dispatchEvent(new Event('playing')));return Promise.resolve();};
  P.pause=function(){this.__paused=true;this.dispatchEvent(new Event('pause'));};
  if(remembered)localStorage.setItem('liangyou:watch-progress:v1',JSON.stringify([{id:'imdb-tt1234567',season:1,episode:2,position:1380,duration:3600,updatedAt:Date.now()}]));
  window.openTitle=()=>{document.getElementById('media-dialog').showModal();document.getElementById('media').dispatchEvent(new CustomEvent('liangyou:media-detail',{detail:{id:'imdb-tt1234567',imdbId:'tt1234567',title:'测试剧集',originalTitle:'Test Series',kind:'tv',year:'2020',section:'watch'}}));};
 },{remembered});
 await page.addScriptTag({content:script});await page.evaluate(()=>window.openTitle());
 await page.waitForFunction(()=>document.querySelector('[data-mtk-episode]'));
 return {page,context,requests,errors};
}
try{
 // First partial response must not reset an existing saved later episode.
 const a=await fixture({progressive:true,remembered:true});
 assert.equal(await a.page.locator('.mtk-playback-start').isDisabled(),true);
 await a.page.clock.runFor(2600);
 await a.page.waitForFunction(()=>!document.querySelector('.mtk-playback-start').disabled);
 assert.match(await a.page.locator('.mtk-playback-status').innerText(),/23:00/);
 assert.equal(await a.page.locator('[data-mtk-episode="2"]').getAttribute('aria-pressed'),'true');
 await a.page.locator('.mtk-playback-start').click();
 await a.page.waitForFunction(()=>document.querySelector('video')?.currentTime===1380);
 check('partial catalogue keeps remembered episode; resume restores exact position');
 await a.page.evaluate(()=>{window.firstVideo=document.querySelector('video');firstVideo.currentTime=1450;firstVideo.dispatchEvent(new Event('timeupdate'));});
 await a.page.locator('.mtk-playback-switch').click();
 await a.page.waitForFunction(()=>document.querySelector('.mtk-playback-status').textContent==='正在播放');
 assert.equal(await a.page.evaluate(()=>document.querySelector('video')===window.firstVideo),true);
 assert.equal(await a.page.evaluate(()=>document.querySelector('video').currentTime),1450);
 assert.equal(a.requests.filter(u=>u.pathname.includes('/api/play/')).at(-1).searchParams.get('skip'),'aggregate:wolong');
 check('manual switch reuses video element and resumes without exposing source names');
 await a.page.locator('.mtk-playback-rate').selectOption('1.5');
 await a.page.locator('.mtk-playback-autonext').uncheck();
 await a.page.evaluate(()=>{document.querySelector('video').currentTime=1500;document.querySelector('video').pause();document.getElementById('media-dialog').close();});
 await a.page.evaluate(()=>window.openTitle());
 await a.page.waitForFunction(()=>!document.querySelector('.mtk-playback-start').disabled).catch(async e=>{console.log('REOPEN_DIAGNOSTIC',JSON.stringify({errors:a.errors,state:await a.page.locator('.mtk-playback').innerText()}));throw e;});
 assert.match(await a.page.locator('.mtk-playback-status').innerText(),/25:00/);
 assert.equal(await a.page.locator('.mtk-playback-rate').inputValue(),'1.5');
 assert.equal(await a.page.locator('.mtk-playback-autonext').isChecked(),false);
 check('progress, speed, and autoplay preference survive closing and reopening');
 assert.deepEqual(a.errors,[]);await a.context.close();

 const b=await fixture();const skipResponse=b.page.waitForResponse(r=>r.url().includes('/api/skip/'));await b.page.locator('.mtk-playback-start').click();
 await b.page.waitForFunction(()=>document.querySelector('.mtk-playback-status').textContent==='正在播放');
 await b.page.waitForFunction(()=>document.querySelector('video'));
 // Wait for skip timestamps to arrive, then simulate a genuine early timeupdate.
 await skipResponse;await b.page.evaluate(()=>Promise.resolve());
 await b.page.evaluate(()=>{const v=document.querySelector('video');v.currentTime=1;v.dispatchEvent(new Event('timeupdate'));});
 await b.page.waitForFunction(()=>document.querySelector('video').currentTime>60);
 check('valid intro markers are applied even though configureSkip receives an identity snapshot');
 const playCount=()=>b.requests.filter(u=>u.pathname.includes('/api/play/')).length;
 const before=playCount();
 await b.page.evaluate(()=>{const v=document.querySelector('video');v.pause();v.__ready=2;v.dispatchEvent(new Event('waiting'));});
 await b.page.clock.runFor(20000);assert.equal(playCount(),before);
 await b.page.evaluate(()=>{const v=document.querySelector('video');v.__paused=false;v.__seeking=true;v.dispatchEvent(new Event('seeking'));v.dispatchEvent(new Event('waiting'));});
 await b.page.clock.runFor(20000);assert.equal(playCount(),before);
 check('pause and scrubbing do not trigger automatic failover');
 const nextResponse=b.page.waitForResponse(r=>r.url().includes('/api/play/')&&new URL(r.url()).searchParams.get('episode')==='2');
 await b.page.evaluate(()=>{const v=document.querySelector('video');v.__seeking=false;v.__ready=4;v.currentTime=3530;v.dispatchEvent(new Event('seeked'));v.dispatchEvent(new Event('timeupdate'));});
 await b.page.waitForFunction(()=>true); // response completion is observed below via the request count
 await nextResponse;await b.page.evaluate(()=>Promise.resolve());
 assert.equal(playCount(),before+1);
 await b.page.evaluate(()=>{window.firstVideo=document.querySelector('video');firstVideo.dispatchEvent(new Event('ended'));});
 await b.page.waitForFunction(()=>document.querySelector('[data-mtk-episode="2"]').getAttribute('aria-pressed')==='true'&&document.querySelector('.mtk-playback-status').textContent==='正在播放');
 assert.equal(playCount(),before+1);assert.equal(await b.page.evaluate(()=>document.querySelector('video')===firstVideo),true);
 check('next episode uses the prepared address without requesting video data or resolving twice');
 assert.equal(await b.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(b.errors,[]);await b.context.close();
 console.log(`${cases} browser regression scenarios passed`);
}finally{await browser.close();}
