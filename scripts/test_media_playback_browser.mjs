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
async function fixture({progressive=false,remembered=false,connection={type:"wifi",effectiveType:"4g"},pair=false,gate=null,wrong=false,mobile=false,outro=false}={}){
 const context=await browser.newContext({viewport:{width:390,height:844},...(mobile?{userAgent:'iPhone Mobile Safari'}:{})});
 const page=await context.newPage(),errors=[],requests=[],probes=[];let titleCalls=0;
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
   if(outro&&u.pathname.includes('/api/skip/'))body.segments.push({type:'outro',start:3480,end:3600});
   if(u.pathname.includes('/api/play/')){
    if(gate)await gate;
    if(wrong)body.episode=99;
    if(pair)body.alternate={...body.media,sourceKey:'aggregate:fast',url:'https://stream.test/fast.mp4'};
   }
   return route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(body)});
  }
  if(u.host==='stream.test'){
   probes.push(route.request().headers().range);
   if(u.pathname==='/fast.mp4')return route.fulfill({status:206,headers:{'access-control-allow-origin':'*'},body:'sample'});
  }
  return route.abort();
 });
 await page.goto('https://playback.test/');
 await page.evaluate(({remembered,connection})=>{
  Object.defineProperty(navigator,'connection',{configurable:true,value:Object.assign(new EventTarget(),connection)});
  const P=HTMLMediaElement.prototype;
  Object.defineProperties(P,{
   src:{configurable:true,get(){return this.__src||'';},set(v){this.__src=v;if(v.endsWith("fast.mp4"))window.fastReady=true;}},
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
 },{remembered,connection});
 await page.addScriptTag({content:script});await page.evaluate(()=>window.openTitle());
 await page.waitForFunction(()=>document.querySelector('[data-mtk-episode]'));
 return {page,context,requests,errors,probes};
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
 await b.page.evaluate(()=>{const v=document.querySelector('video');v.__seeking=false;v.__ready=4;v.currentTime=3570;v.dispatchEvent(new Event('seeked'));v.dispatchEvent(new Event('timeupdate'));});
 await b.page.waitForFunction(()=>true); // response completion is observed below via the request count
 await nextResponse;await b.page.evaluate(()=>Promise.resolve());
 assert.equal(playCount(),before+1);
 await b.page.evaluate(()=>{window.firstVideo=document.querySelector('video');firstVideo.dispatchEvent(new Event('ended'));});
 await b.page.waitForFunction(()=>document.querySelector('[data-mtk-episode="2"]').getAttribute('aria-pressed')==='true'&&document.querySelector('.mtk-playback-status').textContent==='正在播放');
 assert.equal(playCount(),before+1);assert.equal(await b.page.evaluate(()=>document.querySelector('video')===firstVideo),true);
 check('next episode reuses the prepared address and the active video element');
 assert.equal(await b.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(b.errors,[]);await b.context.close();
 const plays=f=>f.requests.filter(u=>u.pathname.includes('/api/play/'));
 const countEpisode=(f,n)=>plays(f).filter(u=>+u.searchParams.get('episode')===n).length;
 const tick=async(f,at)=>f.page.evaluate(time=>{
  const v=document.querySelector('video');v.currentTime=time;v.dispatchEvent(new Event('timeupdate'));
 },at);
 const start=async f=>{
  await f.page.locator('.mtk-playback-start').click();
  await f.page.waitForFunction(()=>document.querySelector('.mtk-playback-status').textContent==='正在播放');
 };
 const done=async f=>{assert.deepEqual(f.errors,[]);await f.context.close();};
 const auto=await fixture();
 await start(auto);
 await tick(auto,3510);
 assert.equal(countEpisode(auto,2),0,'do not prefetch 90 seconds early');
 await auto.page.locator('.mtk-playback-rate').selectOption('1.5');
 const prepared=auto.page.waitForResponse(r=>r.url().includes('/api/play/')&&r.url().includes('episode=2'));
 await tick(auto,3555);await prepared;
 await auto.page.clock.runFor(30500);
 await auto.page.evaluate(()=>document.querySelector('video').dispatchEvent(new Event('ended')));
 await auto.page.waitForFunction(()=>document.querySelector('video').src.endsWith('/2.mp4'));
 assert.equal(countEpisode(auto,2),1);
 check('1.5x uses wall time and the next episode stays fresh through the actual end');await done(auto);

 const expiry=await fixture();
 await start(expiry);
 const pre=expiry.page.waitForResponse(r=>r.url().includes('/api/play/')&&r.url().includes('episode=2'));
 await tick(expiry,3572);await pre;
 await expiry.page.evaluate(()=>document.querySelector('video').pause());
 await expiry.page.clock.runFor(47000);
 const refresh=expiry.page.waitForResponse(r=>r.url().includes('/api/play/')&&r.url().includes('episode=2'));
 await expiry.page.evaluate(()=>document.querySelector('video').play());
 await tick(expiry,3574);await refresh;
 await tick(expiry,3575);
 await expiry.page.evaluate(()=>document.querySelector('video').dispatchEvent(new Event('ended')));
 await expiry.page.waitForFunction(()=>document.querySelector('video').src.endsWith('/2.mp4'));
 assert.equal(countEpisode(expiry,2),2);
 check('a pause beyond the 45-second window renews just once before autoplay');await done(expiry);

 const metered=await fixture({connection:{type:'cellular',effectiveType:'4g'}});
 await metered.page.clock.runFor(1000);
 assert.equal(plays(metered).length,0);
 await start(metered);await tick(metered,3585);await metered.page.clock.runFor(1500);
 assert.equal(plays(metered).length,1);assert.equal(plays(metered)[0].searchParams.has('choices'),false);
 assert.equal(metered.probes.length,0);
 check('cellular links skip warming and route probes while manual playback still works');await done(metered);

 const off=await fixture();
 await off.page.locator('.mtk-playback-preload').selectOption('off');
 await off.page.locator('[data-mtk-episode="3"]').click();await off.page.clock.runFor(800);
 assert.equal(countEpisode(off,3),0);
 await start(off);assert.equal(countEpisode(off,3),1);
 assert.equal(await off.page.evaluate(()=>JSON.parse(localStorage.getItem('liangyou:playback-prefs:v1')).preload),'off');
 check('opt-out persists and changing episodes never warms the cancelled selection');await done(off);

 let release;
 const gate=new Promise(resolve=>{release=resolve;});
 const pending=await fixture({gate});
 const request=pending.page.waitForRequest(r=>r.url().includes('/api/play/'));
 await pending.page.clock.runFor(500);await request;
 assert.equal(await pending.page.locator('video').count(),0);
 await pending.page.locator('.mtk-playback-start').click();release();
 await pending.page.waitForFunction(()=>document.querySelector('video')?.src.endsWith('/1.mp4'));
 assert.equal(plays(pending).length,1);
 check('click adopts in-flight episode resolution without a duplicate API request');await done(pending);

 const pair=await fixture({pair:true});
 const probe=pair.page.waitForResponse(r=>r.url().includes('fast.mp4'));
 await pair.page.clock.runFor(500);await probe;
 await pair.page.waitForFunction(()=>window.fastReady===true);
 assert.equal(await pair.page.locator('video').count(),0);
 assert.equal(plays(pair)[0].searchParams.get('choices'),'2');
 assert.deepEqual(pair.probes.sort(),['bytes=0-32767','bytes=0-32767']);
 await start(pair);
 assert.equal(await pair.page.evaluate(()=>document.querySelector('video').src),'https://stream.test/fast.mp4');
 await pair.page.evaluate(()=>{
  const v=document.querySelector('video');v.currentTime=245;v.__ready=2;v.dispatchEvent(new Event('waiting'));
 });
 await pair.page.clock.runFor(8000);
 await pair.page.waitForFunction(()=>document.querySelector('video')?.src.endsWith('/1.mp4'));
 assert.equal(await pair.page.evaluate(()=>document.querySelector('video').currentTime),245);
 assert.equal(plays(pair).length,1);
 const scores=await pair.page.evaluate(()=>localStorage.getItem('liangyou:playback-quality:v1'));
 assert.ok(scores.includes('aggregate:fast')&&!scores.includes('https://'));
 check('local probes select the better route; a stall reuses the verified spare at the same position');await done(pair);

 const wrong=await fixture({wrong:true});
 const miss=wrong.page.waitForResponse(r=>r.url().includes('/api/play/'));
 await wrong.page.clock.runFor(500);await miss;
 await wrong.page.locator('.mtk-playback-start').click();
 await wrong.page.waitForFunction(()=>document.querySelector('.mtk-playback-status').dataset.state==='error');
 assert.equal(wrong.probes.length,0);assert.equal(await wrong.page.locator('video').count(),0);
 check('a mismatched episode cannot trigger probes or start playback');await done(wrong);
 const limited=await fixture({connection:{type:'wifi',effectiveType:'4g',saveData:true}});
 await limited.page.locator('.mtk-playback-preload').selectOption('on');
 await limited.page.clock.runFor(700);assert.equal(plays(limited).length,0);
 check('save-data overrides explicit preloading');await done(limited);

 const phone=await fixture({mobile:true,pair:true,connection:{}});
 const metadata=phone.page.waitForResponse(r=>r.url().includes('/api/play/'));
 await phone.page.clock.runFor(600);await metadata;
 await phone.page.clock.runFor(1500);
 assert.equal(plays(phone).length,1);assert.equal(phone.probes.length,0);
 assert.equal(await phone.page.evaluate(()=>!!window.fastReady),false);
 await start(phone);assert.equal(plays(phone).length,1);
 check('an unreported mobile connection warms only metadata and never probes media on auto');await done(phone);

 const credits=await fixture({outro:true});
 const markers=credits.page.waitForResponse(r=>r.url().includes('/api/skip/'));
 await start(credits);await markers;await credits.page.clock.runFor(400);
 const nearCredits=credits.page.waitForResponse(r=>r.url().includes('/api/play/')&&r.url().includes('episode=2'));
 await tick(credits,3455);await nearCredits;
 await tick(credits,3479);await tick(credits,3481);
 await credits.page.waitForFunction(()=>document.querySelector('video')?.src.endsWith('/2.mp4'));
 assert.equal(countEpisode(credits,2),1);
 check('verified outro changes the preparation window and automatic advance reuses it');await done(credits);

 const delayed=await fixture();
 await start(delayed);
 await delayed.page.clock.runFor(48000);
 const standby=delayed.page.waitForResponse(r=>r.url().includes('/api/play/')&&r.url().includes('skip='));
 await delayed.page.evaluate(()=>{
  const v=document.querySelector('video');v.currentTime=416;v.__ready=2;v.dispatchEvent(new Event('waiting'));
 });
 await delayed.page.clock.runFor(1700);await standby;
 assert.equal(plays(delayed).length,2);
 await delayed.page.clock.runFor(6300);
 await delayed.page.waitForFunction(()=>document.querySelector('.mtk-playback-status').innerText==='正在播放');
 assert.equal(plays(delayed).length,2);
 assert.equal(await delayed.page.evaluate(()=>document.querySelector('video').currentTime),416);
 check('a late stall prepares a new fallback before switching and does not repeat the request');await done(delayed);
 console.log(`${cases} browser regression scenarios passed`);
}finally{await browser.close();}
