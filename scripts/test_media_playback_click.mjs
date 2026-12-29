import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const script=readFileSync(new URL("../media-title-playback.js",import.meta.url),"utf8");
const section=script.match(/async function startPlayback\(\)\{[\s\S]*?\n\}\n+function mount\(/)?.[0]?.replace(/\n+function mount\($/,"");
assert.ok(section,"Playback function not found");
function harness(body){
 const history=[],button={disabled:false};
 let called=0,src=null;
 const video={
  setAttribute(){},addEventListener(){},load(){},pause(){},canPlayType:()=>true,
  play(){called++;return Promise.resolve();}
 };
 Object.defineProperty(video,"src",{set(v){src=v},get(){return src}});
 const stage={replaceChildren(){},appendChild(){}};
 const target={querySelector(s){return s===".mtk-playback-start"?button:
   s===".mtk-playback-screen"?stage:null}};
 const context={
  active:{title:"Example Series",kind:"tv",id:"bangumi-899",season:1,episode:1,episodes:[1]},
  card:()=>target,serial:0,controller:null,video:null,hls:null,
  pendingSwitch:null,stallTimer:null,lastProgress:0,URL,clearTimeout,setTimeout,
  navigator:{},prefetched:null,spare:null,resolving:false,currentPlan:null,currentSource:null,videoIdentity:null,videoEvents:null,
  prefs:{rate:1},resumeRecord:()=>null,takePrefetch:()=>null,saveWatchProgress(){},
  prefetchNext(){},nextEpisode(){},lastSaved:0,savePrefs(){},
  clearPlayback(){context.serial++;},
  configureSkip(){},
  boxAction(ready){button.disabled=!ready;},
  showStatus(message,state){history.push({message,state})},
  t:a=>a,
  route:()=>"https://example.com/api/play/work/bangumi-899?episode=1",
  json:async()=>body,
  AbortController,
  sameIdentity:()=>true,
  safeStream:v=>v?.url||null,
  document:{createElement:()=>video,addEventListener(){},hidden:false},
  episodeLabel:n=>"第 "+n+" 集",
  resetStage(){},
  loadHls:async()=>{throw Error("unexpected hls")},
 };
 vm.createContext(context);
 const helpers=script.slice(script.indexOf("function networkPolicy()"),script.indexOf("function stopMetadata()"));
 const call=vm.runInContext('"use strict";'+helpers+'\n('+section+')',context);
 return {run:async()=>{await call();clearTimeout(context.stallTimer);context.videoEvents?.abort();},history,button,getPlayed:()=>called,getSrc:()=>src};
}
test("clicking Play issues a request, reports unavailable streams instead of throwing ReferenceError",async()=>{
 const app=harness({ok:false,status:"no_verified_stream"});
 await app.run();
 assert.ok(app.history.some(x=>x.message.includes("没有通过验证")));
 assert.equal(app.button.disabled,false);
 assert.equal(app.getPlayed(),0);
});
test("clicking Play actually reaches video element and starts verified MP4",async()=>{
 const app=harness({ok:true,status:"ready",kind:"tv",season:1,episode:1,
   media:{url:"https://media.example.org/episode.mp4",format:"mp4",cors:true}});
 await app.run();
 assert.equal(app.getSrc(),"https://media.example.org/episode.mp4");
 assert.equal(app.getPlayed(),1);
 assert.equal(app.button.disabled,false);
});

test("the central circle is the only Play control in each title card",()=>{
 const start=script.indexOf("function playbackPlaceholder(");
 const end=script.indexOf("function renderEpisodes(){",start);
 assert.ok(start>=0&&end>start,"Playback markup helpers not found");
 const context={tr:value=>String(value),t:value=>value,prefs:{rate:1,autoSkip:true,autoNext:true}};
 vm.createContext(context);
 const parts=vm.runInContext(script.slice(start,end)+"\n({playbackHtml,playbackPlaceholder})",context);
 const html=parts.playbackHtml({id:"bangumi-899",kind:"tv",title:"名侦探柯南",episode:1});
 assert.match(html,/<button[^>]+class="mtk-playback-start mtk-playback-symbol"/);
 assert.equal((html.match(/class="mtk-playback-start/g)||[]).length,1);
 assert.doesNotMatch(html,/站内播放|Play here/);
 assert.match(html,/mtk-playback-actions" hidden/);
 assert.match(script,/if\(e\.target\.closest\("\.mtk-playback-start"\)&&!resolving\)startPlayback\(\)/);
});
test("central circle becomes enabled only after the work has matching episodes",()=>{
 const start=script.indexOf("function boxAction(ready){");
 const end=script.indexOf("let hlsPromise=null;",start);
 assert.ok(start>=0&&end>start,"Playback button control not found");
 const play={disabled:true,setAttribute(key,value){this[key]=value}};
 const actions={hidden:true},retry={hidden:true};
 const context={resolving:false,card:()=>({querySelector(sel){return ({
  ".mtk-playback-start":play,".mtk-playback-actions":actions,".mtk-playback-retry":retry
 })[sel]}}),t:value=>value};
 vm.createContext(context);
 const boxAction=vm.runInContext("("+script.slice(start,end).trim()+")",context);
 boxAction(true);
 assert.equal(play.disabled,false);
 assert.equal(actions.hidden,true);
 boxAction(false);
 assert.equal(play.disabled,true);
 assert.equal(actions.hidden,false);
 assert.equal(retry.hidden,false);
});

test("automatic recovery hides source choices and restores playback position",()=>{
 const start=script.indexOf("function tryInvisibleSwitch(");
 const end=script.indexOf("function validSkip(",start);
 assert.ok(start>=0&&end>start,"Auto failover handler missing");
 const context={
  validSourceKey:vm.runInNewContext("("+script.slice(script.indexOf("function validSourceKey("),script.indexOf("function routeHistory(")).trim()+")"),
  serial:7,active:{id:"bangumi-899"},lastProgress:13,pendingSwitch:null,
  showStatus(){},t:value=>value,called:0,startPlayback(){context.called++;}
 };
 vm.createContext(context);
 const sw=vm.runInContext("("+script.slice(start,end).trim()+")",context);
 assert.equal(sw("primary",7,{currentTime:28.5},0,[],"video_error"),true);
 assert.equal(context.called,1);
 assert.deepEqual(JSON.parse(JSON.stringify(context.pendingSwitch.failed)),["primary"]);
 assert.equal(context.pendingSwitch.resumeAt,28.5);
 assert.equal(context.pendingSwitch.attempt,1);
 assert.equal(sw("aggregate",7,{currentTime:29.1},1,["primary"],"buffer"),true);
 assert.deepEqual(JSON.parse(JSON.stringify(context.pendingSwitch.failed)),["primary","aggregate"]);
 assert.equal(sw("jianpian",7,{currentTime:30},3,["primary","aggregate"],"error"),false);
 assert.equal(sw("aggregate:wolong",7,{currentTime:31},1,["primary"],"error"),true);
 assert.deepEqual(JSON.parse(JSON.stringify(context.pendingSwitch.failed)),["primary","aggregate:wolong"]);
 assert.equal(context.called,3);
});
test("player keeps server-directed source IDs out of visible UI",()=>{
 assert.doesNotMatch(script,/class="(?:source-picker|source-selector|source-choice)"/);
 assert.match(script,/searchParams\.set\("skip",plan\.failed\.join\(","\)\)/);
 assert.match(script,/setTimeout\(\(\)=>\{/);
 assert.match(script,/v\.currentTime=position/);
});

function episodeRenderHarness(isMobile,count=300,selected=243){
 const sectionStart=script.indexOf("function episodesPerPage(){");
 const sectionEnd=script.indexOf("function resetStage(){",sectionStart);
 assert.ok(sectionStart>=0&&sectionEnd>sectionStart,"Responsive episode renderer not found");
 const info={id:"bangumi-123",title:"Example TV",kind:"tv",season:1,episode:selected,page:0,
  seasons:[],fixedSeason:false,episodes:Array.from({length:count},(_,i)=>i+1)};
 const fields={controls:{},seasonRow:{},seasonSelect:{innerHTML:""},total:{textContent:""},
  list:{innerHTML:""},nav:{innerHTML:""},now:{textContent:""}};
 const selectors={
  ".mtk-playback-controls":fields.controls,
  ".mtk-playback-season-row":fields.seasonRow,
  ".mtk-playback-season":fields.seasonSelect,
  ".mtk-playback-episode-total":fields.total,
  ".mtk-playback-episodes":fields.list,
  ".mtk-playback-pages":fields.nav,
  ".mtk-playback-now":fields.now
 };
 const context={active:info,window:{matchMedia:()=>({matches:isMobile})},
  card:()=>({querySelector:sel=>selectors[sel]}),t:a=>a,episodeLabel:n=>"第 "+n+" 集",
  boxAction(){},Math,Array,Set};
 vm.createContext(context);
 const funcs=vm.runInContext(script.slice(sectionStart,sectionEnd)+"\n({episodesPerPage,renderEpisodes})",context);
 return {info,fields,...funcs};
}
test("mobile episode grid has exactly 12 readable items and correct long-series range navigation",()=>{
 const h=episodeRenderHarness(true,300,243);
 assert.equal(h.episodesPerPage(),12);
 h.info.page=20;
 h.renderEpisodes();
 assert.equal((h.fields.list.innerHTML.match(/data-mtk-episode=/g)||[]).length,12);
 assert.match(h.fields.list.innerHTML,/data-mtk-episode="241"/);
 assert.match(h.fields.list.innerHTML,/data-mtk-episode="252"/);
 assert.doesNotMatch(h.fields.list.innerHTML,/data-mtk-episode="253"/);
 assert.match(h.fields.nav.innerHTML,/<select class="mtk-playback-page-select"/);
 assert.match(h.fields.nav.innerHTML,/>241–252<\/option>/);
 assert.match(h.fields.total.textContent,/300/);
 assert.equal(h.fields.seasonRow.hidden,true,"Do not invent additional seasons");
});
test("desktop shows 24 episodes and preserves active episode when paging",()=>{
 const h=episodeRenderHarness(false,280,243);
 assert.equal(h.episodesPerPage(),24);
 h.info.page=10;
 h.renderEpisodes();
 assert.equal((h.fields.list.innerHTML.match(/data-mtk-episode=/g)||[]).length,24);
 assert.match(h.fields.list.innerHTML,/data-mtk-episode="241"/);
 assert.match(h.fields.list.innerHTML,/data-mtk-episode="264"/);
 assert.equal(h.info.episode,243);
});
