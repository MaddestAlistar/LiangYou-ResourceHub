/* Per-title playback: no global search, no media proxy, bounded preparation, playback only on click.
   The upstream API must validate TMDB identity and media signatures. */
(()=>{
"use strict";
const root=document.getElementById("media"),dialog=document.getElementById("media-dialog");
if(!root||!dialog)return;
const ENDPOINT="https://liangyou-title-playback.maddestalistar.workers.dev";
let active=null,controller=null,serial=0,video=null,hls=null;
let pendingSwitch=null,stallTimer=null,lastProgress=0,skipAbort=null;
let videoEvents=null,metadataAbort=null,metadataTimer=null,metadataGeneration=0;
let prefetched=null,lastSaved=0,currentSource=null,currentPlan=null,videoIdentity=null,resolving=false;
const HISTORY_KEY="liangyou:watch-progress:v1",PREFS_KEY="liangyou:playback-prefs:v1";
function localRead(key,fallback){try{return JSON.parse(localStorage.getItem(key)||"null")||fallback;}catch{return fallback;}}
const savedPrefs=localRead(PREFS_KEY,{});
const prefs={preload:["on","off"].includes(savedPrefs.preload)?savedPrefs.preload:"auto",autoNext:savedPrefs.autoNext!==false,autoSkip:savedPrefs.autoSkip!==false,
 rate:[.75,1,1.25,1.5,1.75,2].includes(savedPrefs.rate)?savedPrefs.rate:1};
function savePrefs(){try{localStorage.setItem(PREFS_KEY,JSON.stringify(prefs));}catch{}}
function watchRecord(info){const list=localRead(HISTORY_KEY,[]);return Array.isArray(list)?list.find(x=>x?.id===info.id):null;}
function resumeRecord(info){const r=watchRecord(info);return r&&r.season===info.season&&r.episode===info.episode&&
 Number.isFinite(r.position)&&r.position>=5&&Number.isFinite(r.duration)&&r.duration-r.position>15?r:null;}
function saveWatchProgress(ended=false){
 if(!video||!videoIdentity||!Number.isFinite(video.currentTime)||!Number.isFinite(video.duration)||video.duration<30)return;
 if(video.currentTime<1&&!ended)return;
 const record={...videoIdentity,position:ended?0:video.currentTime,duration:video.duration,updatedAt:Date.now()};
 const history=localRead(HISTORY_KEY,[]),rows=Array.isArray(history)?history:[];
 try{localStorage.setItem(HISTORY_KEY,JSON.stringify([record,...rows.filter(x=>x?.id!==record.id)].slice(0,80)));}catch{}
 lastSaved=Date.now();
}
function clock(seconds){const n=Math.floor(seconds);return Math.floor(n/60)+":"+String(n%60).padStart(2,"0");}
// Only warm a single episode. A click may adopt its pending lookup, verified
// response and detached HLS player. No stream URLs are stored on disk by us.
const FRESH_MS=45000,qualityKey="liangyou:playback-quality:v1",outroStarts=new WeakMap();
let warmTimer=null,spare=null;
function networkPolicy(){
 const c=navigator.connection||{};
 const slow=["slow-2g","2g","3g"].includes(c.effectiveType);
 const metered=!!c.saveData||c.type==="cellular"||c.type==="none"||navigator.onLine===false;
 const unknownMobile=(!c.type||c.type==="unknown")&&(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1);
 const enabled=prefs.preload!=="off"&&!metered&&!slow&&!document.hidden;
 return {enabled,warm:enabled&&(!unknownMobile||prefs.preload==="on"),slow,metered,
  group:(c.type||"unknown")+"-"+(c.effectiveType||"default")};
}
function bufferSettings(stalls=0){
 const {slow,metered}=networkPolicy();
 const seconds=metered?12:Math.min(48,(slow?30:20)+8*Math.min(stalls,3));
 return {maxBufferLength:seconds,maxMaxBufferLength:seconds+6,
  maxBufferSize:(metered?8:24)*1024*1024,backBufferLength:metered?10:30};
}
function stallDelay(initial,stalls){
 const {slow,metered}=networkPolicy(),rtt=Number(navigator.connection?.rtt)||0;
 const extra=slow?5000:metered?2200:Math.min(3500,rtt*5);
 return (initial?10500:Math.max(4500,7000-stalls*750))+extra;
}
function validSourceKey(key){
 return ["primary","jianpian","aggregate"].includes(key)||/^aggregate:[a-z0-9-]{1,28}$/.test(String(key||""));
}
function routeHistory(){
 const list=localRead(qualityKey,[]);
 return Array.isArray(list)?list.filter(x=>x&&validSourceKey(x.key)&&Number.isFinite(x.ms)&&Date.now()-x.at<86400000).slice(0,32):[];
}
function noteRoute(key,ms){
 if(!validSourceKey(key))return;
 const group=networkPolicy().group,list=routeHistory(),old=list.find(x=>x.key===key&&x.group===group);
 const sample=Math.min(16000,Math.max(0,ms));
 const entry={key,group,ms:Math.round(old?.ms!=null?old.ms*.4+sample*.6:sample),at:Date.now()};
 try{localStorage.setItem(qualityKey,JSON.stringify([entry,...list.filter(x=>x!==old)].slice(0,32)));}catch{}
}
function verified(body,info,episode){
 return body?.ok===true&&body.status==="ready"&&sameIdentity(body,info)&&body.season===info.season&&
  body.episode===episode&&!!safeStream(body.media);
}
function orderRoutes(body,probes=new Map()){
 const a=body.media,b=body.alternate;
 if(!safeStream(a)||!safeStream(b)||!validSourceKey(b.sourceKey)||a.sourceKey===b.sourceKey||a.url===b.url)
  return {...body,alternate:null};
 const records=routeHistory(),group=networkPolicy().group;
 const score=m=>{
  const previous=records.find(x=>x.key===m.sourceKey&&x.group===group)?.ms??1800;
  const measured=probes.get(m.url);
  return (measured??(m.cors?1000:700))+Math.min(3500,previous*.28);
 };
 return score(b)+50<score(a)?{...body,media:b,alternate:a}:body;
}
// A short CORS range samples the viewer's route, without downloading an entire
// video if an origin ignores Range. A failed probe never removes a valid source.
async function sample(url,signal,bytes){
 const response=await fetch(url,{signal,mode:"cors",credentials:"omit",referrerPolicy:"no-referrer",
  headers:{Range:"bytes=0-"+(bytes-1)},priority:"low"});
 const reader=response.body?.getReader();
 if(!reader)throw Error("empty");
 try{
  if(!response.ok)throw Error("unavailable");
  const data=new Uint8Array(bytes);let n=0;
  while(n<bytes){
   const {done,value}=await reader.read();if(done)break;
   const part=value.subarray(0,bytes-n);data.set(part,n);n+=part.length;
  }
  if(!n)throw Error("empty");
  return data.subarray(0,n);
 }finally{reader.cancel().catch(()=>{});}
}
function warmNative(entry,media){
 // Native decoders manage their own cache. Reuse the element itself rather
 // than issuing a Range request which Safari might fetch again on play.
 const preview=document.createElement("video");
 preview.preload="metadata";preview.playsInline=true;
 entry.native=preview;
 const discard=()=>{if(entry.native===preview)disposePlayer(entry);};
 preview.addEventListener("error",discard,{once:true});
 entry.limit=setTimeout(discard,8000);
 preview.addEventListener("loadedmetadata",()=>{
  if(entry.native===preview)clearTimeout(entry.limit);
 },{once:true});
 preview.src=media.url;
}
function disposePlayer(entry){
 if(!entry)return;
 clearTimeout(entry.limit);
 const native=entry.native;entry.native=null;
 if(native){native.removeAttribute("src");native.load();}
 const player=entry.player;entry.player=null;
 if(player)try{player.destroy();}catch{}
}
function cancelPrefetch(){
 clearTimeout(warmTimer);warmTimer=null;
 const entry=prefetched;prefetched=null;
 if(entry){entry.controller.abort();clearTimeout(entry.expiry);disposePlayer(entry);}
}
async function warmMedia(entry){
 const available=()=>prefetched===entry&&!entry.controller.signal.aborted&&networkPolicy().warm;
 const candidates=[entry.body.media,entry.body.alternate].filter(x=>x?.cors);
 if(candidates.length===2){
  const ac=new AbortController(),cancel=()=>ac.abort(),probes=new Map();
  entry.controller.signal.addEventListener("abort",cancel,{once:true});
  const timed=setTimeout(cancel,1200);
  try{
   await Promise.all(candidates.map(async m=>{
    const since=performance.now();
    try{
     const hit=await sample(m.url,ac.signal,32768);
     if(m.format==="hls"&&!new TextDecoder().decode(hit.subarray(0,60)).trimStart().startsWith("#EXTM3U"))throw Error("bad_playlist");
     probes.set(m.url,performance.now()-since);
    }catch{probes.set(m.url,2500);}
    if(available())entry.body=orderRoutes(entry.body,probes);
   }));
  }finally{clearTimeout(timed);entry.controller.signal.removeEventListener("abort",cancel);}
 }
 if(!available())return;
 const media=entry.body.media;
 if(!media.cors)return;
 // Some Chromium versions download multiple segments even for preload=metadata.
 // Prefer a detached, single-fragment HLS loader there. Safari retains native HLS.
 const nativeHls=document.createElement("video").canPlayType("application/vnd.apple.mpegurl");
 if(media.format==="mp4"||nativeHls&&(!window.MediaSource||/Apple/.test(navigator.vendor))){
  if(!video)warmNative(entry,media);
  else if(candidates.length<2){
   // Preserve the gesture-authorized element for continuous native playback.
   const timer=setTimeout(()=>entry.controller.abort(),3000);
   try{await sample(media.url,entry.controller.signal,media.format==="mp4"?196608:32768);}
   finally{clearTimeout(timer);}
  }
  return;
 }
 const Hls=await loadHls();if(!available())return;
 let transferred=0;
 const player=new Hls({enableWorker:true,...bufferSettings(),startFragPrefetch:true,
  startPosition:entry.resume||-1,xhrSetup(xhr){
   let previous=0;
   xhr.addEventListener("progress",event=>{
    if(entry.player!==player)return;
    transferred+=Math.max(0,event.loaded-previous);previous=event.loaded;
    if(transferred>4*1024*1024)disposePlayer(entry);
   });
  }});
 entry.player=player;
 player.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal&&entry.player===player)disposePlayer(entry);});
 player.loadSource(media.url);
}
function requestUrl(url){
 const target=new URL(url);
 if(networkPolicy().enabled)target.searchParams.set("choices","2");
 return target.href;
}
function beginPrefetch(info,episode){
 const url=route("play",info,episode);
 if(prefetched?.url===url||!networkPolicy().enabled)return;
 cancelPrefetch();
 const entry={url,controller:new AbortController(),body:null,at:0,
  resume:episode===info.episode?resumeRecord(info)?.position||0:0};
 prefetched=entry;
 entry.promise=json(requestUrl(url),entry.controller.signal,30000).then(body=>{
  if(entry.controller.signal.aborted||!verified(body,info,episode))return null;
  entry.at=Date.now();entry.body=orderRoutes(body);
  if(prefetched===entry){
   entry.expiry=setTimeout(()=>{if(prefetched===entry)cancelPrefetch();},FRESH_MS);
   if(networkPolicy().warm)warmMedia(entry).catch(()=>disposePlayer(entry));
  }
  return entry.body;
 }).catch(()=>null);
}
function prepareCurrent(){
 const info=active;
 if(!info||video||resolving||!networkPolicy().enabled||!info.episodes.includes(info.episode))return;
 const episode=info.episode;
 clearTimeout(warmTimer);
 warmTimer=setTimeout(()=>{
  if(active===info&&info.episode===episode&&!video&&!resolving&&card())beginPrefetch(info,episode);
 },350);
}
function prefetchNext(v,info){
 if(!prefs.autoNext||info.kind!=="tv"||v.paused||v.seeking||v.readyState<3)return;
 const end=prefs.autoSkip&&outroStarts.get(v)||v.duration;
 const remaining=(end-v.currentTime)/(v.playbackRate||1);
 // Wall time, including speed and skipped credits. Keep headroom within the
 // 45-second URL lifetime. An expired hint can be refreshed after a long pause.
 if(!Number.isFinite(remaining)||v.currentTime<10||remaining>32||remaining<=0)return;
 const index=info.episodes.indexOf(info.episode),next=index>=0&&info.episodes[index+1];
 if(next&&networkPolicy().enabled)beginPrefetch(info,next);
}
function takePrefetch(url,plan){
 const entry=prefetched;
 if(plan.failed.length){
  if(spare?.url===route("play",active,active.episode)&&Date.now()-spare.at<FRESH_MS&&
     !plan.failed.includes(spare.body?.media.sourceKey))return spare;
  return null;
 }
 if(entry?.url!==url||entry.at&&Date.now()-entry.at>=FRESH_MS)return null;
 prefetched=null;clearTimeout(entry.expiry);
 return entry;
}
function stopMetadata(){metadataGeneration++;metadataAbort?.abort();metadataAbort=null;clearTimeout(metadataTimer);metadataTimer=null;}

const en=()=>document.documentElement.lang.toLowerCase().startsWith("en");
const t=(a,b)=>en()?b:a;
const tr=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const idValid=info=>/^[a-z][a-z0-9-]{2,90}$/.test(String(info?.id||""))&&
 String(info?.title||"").trim().length>=2&&["movie","tv","anime"].includes(info?.kind);
const canonical=info=>/^tmdb-(movie|tv)-([1-9]\d{0,9})$/.exec(String(info?.id||""));
function seasonFromTitle(title){
 const m=String(title||"").match(/第\s*([一二三四五六七八九十\d]+)\s*季|\bseason\s*(\d+)\b/i);
 if(!m){
  const trailing=String(title||"").match(/\s([2-9]|[1-5]\d)$/);
  return trailing?Number(trailing[1]):1;
 }
 const n=m[1]||m[2],zh={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
 return /^\d+$/.test(n)?Number(n):(zh[n]||1);
}
function route(mode,info,episode){
 const m=canonical(info);
 const url=new URL(ENDPOINT+(m?"/api/"+mode+"/"+m[1]+"/"+m[2]:
   "/api/"+mode+"/work/"+encodeURIComponent(info.id)));
 url.searchParams.set("season",String(info.season));
 if(episode!=null)url.searchParams.set("episode",String(episode));
 if(!m){
   url.searchParams.set("kind",info.kind);
   url.searchParams.set("title",info.title);
   url.searchParams.set("original",info.originalTitle||"");
   url.searchParams.set("year",info.year||"");
 }
 return url.toString();
}
function sameIdentity(body,info){
 return body?.kind===info.kind&&body?.workId===info.id&&
  (canonical(info)?Number(body.tmdbId)===Number(info.tmdbId):body.tmdbId===null);
}
const inRange=(x,max)=>Number.isSafeInteger(Number(x))&&Number(x)>=1&&Number(x)<=max;
function clearPlayback(preserveVideo=false,keepPrefetch=false){
 saveWatchProgress();serial++;resolving=false;
 spare?.controller?.abort();spare=null;
 if(video)outroStarts.delete(video);
 videoEvents?.abort();videoEvents=null;skipAbort?.abort();skipAbort=null;
 if(typeof CustomEvent!=="undefined"&&typeof document.dispatchEvent==="function")
  document.dispatchEvent(new CustomEvent("liangyou:player-stop"));
 clearTimeout(stallTimer);stallTimer=null;
 controller?.abort();controller=null;
 if(!keepPrefetch)cancelPrefetch();
 if(hls){try{hls.destroy();}catch{}hls=null;}
 if(video){video.pause();if(!preserveVideo){video.removeAttribute("src");video.load();video=null;}}
 videoIdentity=null;
}
function card(){
 return dialog.querySelector(".mtk-playback");
}
function showStatus(message,style=""){
 const p=card()?.querySelector(".mtk-playback-status");
 if(p){p.textContent=message+(active?.licenseCredit?" · "+active.licenseCredit:"");p.dataset.state=style;}
}
function saveSelection(){
 if(!active)return;
 try{sessionStorage.setItem("liangyou:playback:"+active.id,JSON.stringify({season:active.season,episode:active.episode}));}catch{}
}
function restoreSelection(info){
 try{const v=JSON.parse(sessionStorage.getItem("liangyou:playback:"+info.id)||"null")||watchRecord(info);
  return {season:inRange(v?.season,60)?Number(v.season):1,episode:inRange(v?.episode,3000)?Number(v.episode):1};}
 catch{const r=watchRecord(info);return {season:inRange(r?.season,60)?r.season:1,episode:inRange(r?.episode,3000)?r.episode:1};}
}
function playbackPlaceholder(info,caption){
 const title=String(info?.title||"");
 const now=info?.kind==="movie"?title:title+" · "+episodeLabel(info?.episode||1);
 return '<div class="mtk-playback-placeholder">'+
  '<button type="button" class="mtk-playback-start mtk-playback-symbol" disabled aria-label="'+
  tr(t("播放当前作品","Play this title"))+'" title="'+tr(t("点击播放","Tap to play"))+'">'+
  '<span aria-hidden="true">▶</span></button>'+
  '<span class="mtk-playback-now">'+tr(now)+'</span>'+
  '<small>'+tr(caption)+'</small></div>';
}
function playbackHtml(info){
 return '<section class="mtk-playback mi-detail-block" data-mtk-playback-id="'+tr(info.id)+'">'+
  '<div class="mtk-playback-head"><h3>'+t("影视播放","Play this title")+'</h3>'+
  '<span class="mtk-playback-identity">'+t("自动匹配当前作品","Matched per title")+'</span></div>'+
  '<div class="mtk-playback-screen">'+playbackPlaceholder(info,
    t("正在核对可用的视频资源","Checking available video resources"))+'</div>'+
  '<div class="mtk-playback-controls" hidden><label class="mtk-playback-season-row">'+t("选择季度","Season")+
  ' <select class="mtk-playback-season" aria-label="'+t("选择季度","Choose season")+'"></select></label>'+
  '<div class="mtk-playback-episode-head"><div class="mtk-playback-episode-heading"><strong>'+t("选集","Episodes")+'</strong>'+
  '<span class="mtk-playback-episode-total"></span></div>'+
  '<div class="mtk-playback-pages"></div></div><div class="mtk-playback-episodes" role="group" aria-label="'+t("选择集数","Select episode")+'"></div></div>'+
  '<div class="mtk-playback-actions" hidden><button type="button" class="mtk-playback-retry">'+
  t("重新匹配","Retry match")+'</button></div>'+
  '<div class="mtk-playback-options">'+
  '<button type="button" class="mtk-playback-switch" disabled>'+t("播放卡顿？重新匹配","Try another stream")+'</button>'+
  '<button type="button" class="mtk-playback-restart" hidden>'+t("从头播放","Start over")+'</button>'+
  '<label>'+t("倍速","Speed")+' <select class="mtk-playback-rate" aria-label="'+t("播放速度","Playback speed")+'">'+
  [.75,1,1.25,1.5,1.75,2].map(rate=>'<option value="'+rate+'"'+(prefs.rate===rate?' selected':'')+'>'+rate+'×</option>').join('')+'</select></label>'+
  '<label>'+t("预加载","Preload")+' <select class="mtk-playback-preload" aria-label="'+t("预加载","Preload")+'">'+
   [["auto","自动","Auto"],["on","开启","On"],["off","关闭","Off"]].map(([k,zh,eng])=>'<option value="'+k+'"'+
    (k===prefs.preload?" selected":"")+'>'+t(zh,eng)+'</option>').join("")+'</select></label>'+
  '<label><input type="checkbox" class="mtk-playback-autonext"'+(prefs.autoNext?' checked':'')+'>'+t("自动连播","Autoplay next")+'</label>'+
  '<label><input type="checkbox" class="mtk-playback-autoskip"'+(prefs.autoSkip?' checked':'')+'>'+t("跳过片头片尾","Skip intro / outro")+'</label></div>'+
  '<p class="mtk-playback-status" role="status" aria-live="polite">'+t("正在查找本片对应的播放资源…","Finding this title’s stream…")+'</p>'+
  '</section>';
}
function episodeLabel(n){return t("第 "+n+" 集","Episode "+n);}
function episodesPerPage(){
 return window.matchMedia?.("(max-width:650px)")?.matches?12:24;
}
function renderEpisodes(){
 const box=card(),info=active;if(!box||!info)return;
 const controls=box.querySelector(".mtk-playback-controls");
 controls.hidden=info.kind==="movie"||!info.episodes.length;
 const seasonRow=box.querySelector(".mtk-playback-season-row"),seasonSelect=box.querySelector(".mtk-playback-season");
 if(info.kind==="tv"){
  // Never invent seasons when the catalog does not provide actual season metadata.
  const options=info.seasons?.length?info.seasons:[{number:info.season}];
  seasonSelect.innerHTML=options.map(s=>'<option value="'+s.number+'"'+(s.number===info.season?" selected":"")+">"+
    t("第 "+s.number+" 季","Season "+s.number)+"</option>").join("");
  seasonRow.hidden=options.length<2;
 }
 const count=info.episodes.length,perPage=episodesPerPage();
 const pageCount=Math.ceil(count/perPage);
 info.page=Math.min(Math.max(0,info.page||0),Math.max(0,pageCount-1));
 const visible=info.episodes.slice(info.page*perPage,(info.page+1)*perPage);
 const total=box.querySelector(".mtk-playback-episode-total");
 if(total)total.textContent=t("共 "+count+" 集",count+" episodes");
 box.querySelector(".mtk-playback-episodes").innerHTML=visible.map(n=>
   '<button type="button" data-mtk-episode="'+n+'" aria-pressed="'+(n===info.episode)+'">'+
     (n===info.episode?"▶ ":"")+episodeLabel(n)+'</button>').join("");
 const nav=box.querySelector(".mtk-playback-pages");
 const ranges=Array.from({length:pageCount},(_,i)=>{
   const first=info.episodes[i*perPage],last=info.episodes[Math.min(count-1,(i+1)*perPage-1)];
   return '<option value="'+i+'"'+(i===info.page?" selected":"")+'>'+
     first+"–"+last+'</option>';
 }).join("");
 nav.innerHTML=pageCount<=1?"":'<button type="button" data-mtk-page="-1" aria-label="'+
  t("上一组选集","Previous episodes")+'"'+(info.page===0?" disabled":"")+'>‹</button>'+
  '<select class="mtk-playback-page-select" aria-label="'+t("选择集数范围","Select episode range")+'">'+
  ranges+'</select>'+
  '<button type="button" data-mtk-page="1" aria-label="'+t("下一组选集","Next episodes")+'"'+
  (info.page>=pageCount-1?" disabled":"")+'>›</button>';
 boxAction(info.episodes.includes(info.episode));
 const txt=box.querySelector(".mtk-playback-now");
 if(txt)txt.textContent=info.kind==="movie"?info.title:info.title+" · "+episodeLabel(info.episode);
}
function resetStage(){
 if(active)active.licenseCredit="";
 pendingSwitch=null;lastProgress=0;
 const screen=card()?.querySelector(".mtk-playback-screen");
 if(!screen||!active)return;
 screen.innerHTML=playbackPlaceholder(active,t("点击画面中央的按钮播放","Tap the center play button"));
}
async function json(url,signal,timeoutMs=40000){
 const ac=new AbortController(),abort=()=>ac.abort(signal?.reason);
 if(signal?.aborted)abort();else signal?.addEventListener("abort",abort,{once:true});
 const timer=setTimeout(()=>ac.abort(new DOMException("Request timed out","TimeoutError")),timeoutMs);
 try{
  const r=await fetch(url,{signal:ac.signal,mode:"cors",credentials:"omit",cache:"no-store"});
  const body=await r.json();if(!r.ok||!body)throw Error("unavailable");return body;
 }finally{clearTimeout(timer);signal?.removeEventListener("abort",abort);}
}
function resumeCaption(info){const record=resumeRecord(info);return record?t("继续观看 ","Continue at ")+clock(record.position):t("点击画面中央的按钮播放","Tap the center play button");}
async function lookup(autoStart=false,manual=false){
 if(!active||!card())return;
 stopMetadata();clearPlayback();const info=active,generation=metadataGeneration,season=info.season;
 const ac=new AbortController();metadataAbort=ac;const started=Date.now();
 showStatus(t("正在匹配当前作品…","Matching this title…"));resetStage();
 let first=true,launched=false;
 async function refresh(){
  try{
   const query=new URL(route("title",info));
   if(first&&manual)query.searchParams.set("retry","1");
   const body=await json(query.href,ac.signal);
   if(ac.signal.aborted||generation!==metadataGeneration||active!==info||info.season!==season||!card())return;
   if(body.ok!==true||!sameIdentity(body,info)||body.season!==season)throw Error("identity_mismatch");
   info.seasons=Array.isArray(body.seasons)?body.seasons.filter(s=>inRange(s?.number,60)).slice(0,45):[];
   const incoming=Array.isArray(body.episodes)?body.episodes.filter(e=>inRange(e,3000)).map(Number):[];
   info.episodes=[...new Set([...info.episodes,...incoming])].sort((a,b)=>a-b);
   info.complete=body.complete!==false;
   if(info.complete&&info.episodes.length&&!info.episodes.includes(info.episode)&&!video&&!resolving)info.episode=info.episodes[0];
   if(first){info.page=Math.max(0,Math.floor(Math.max(0,info.episodes.indexOf(info.episode))/episodesPerPage()));first=false;}
   renderEpisodes();saveSelection();
   const ready=info.episodes.includes(info.episode);
   if(!video&&!resolving){
    boxAction(ready);
    const caption=card()?.querySelector(".mtk-playback-placeholder small");if(caption&&ready)caption.textContent=resumeCaption(info);
    const restart=card()?.querySelector(".mtk-playback-restart");if(restart)restart.hidden=!ready||!resumeRecord(info);
    showStatus(ready?resumeCaption(info):!info.complete?t("正在补充集数…","Finding more episodes…"):
      t("暂未匹配到这部作品的播放资源。","No matching stream found for this title."),ready?"success":"empty");
    if(autoStart&&ready&&!launched){launched=true;startPlayback();}
    else if(ready)prepareCurrent();
   }
   if(!info.complete&&Date.now()-started<45000)metadataTimer=setTimeout(refresh,Math.min(6000,Math.max(2000,Number(body.retryAfterMs)||2500)));
   else if(!info.complete&&!ready&&!video)showStatus(t("部分集数仍未找到，可以重新匹配。","Some episodes are still missing. Try matching again."),"empty");
  }catch(e){
   if(ac.signal.aborted||generation!==metadataGeneration||active!==info)return;
   if(!video&&!resolving){boxAction(info.episodes.includes(info.episode));showStatus(t("匹配暂时未完成，请点击重新匹配。","Matching timed out. Please retry."),"error");}
  }
 }
 await refresh();
}
function boxAction(ready){
 const pane=card(),play=pane?.querySelector(".mtk-playback-start"),
   actions=pane?.querySelector(".mtk-playback-actions"),retry=pane?.querySelector(".mtk-playback-retry");
 if(play){
  play.disabled=!ready||resolving;
  play.setAttribute("aria-label",ready?
    t("播放当前作品","Play this title"):
    t("正在匹配播放资源","Checking playback availability"));
 }
 const change=pane?.querySelector(".mtk-playback-switch");if(change)change.disabled=!ready||resolving;
 if(actions)actions.hidden=ready;
 if(retry)retry.hidden=ready;
}
let hlsPromise=null;
async function loadHls(){
 if(window.Hls?.isSupported?.())return window.Hls;
 if(!hlsPromise)hlsPromise=(async()=>{
  for(const src of ["https://cdn.jsdelivr.net/npm/hls.js@1.7.3/dist/hls.min.js",
                   "https://unpkg.com/hls.js@1.7.3/dist/hls.min.js"]){
   try{
    await new Promise((resolve,reject)=>{
     const s=document.createElement("script");s.src=src;s.async=true;
     const timer=setTimeout(()=>{s.remove();reject(Error("timeout"));},8000);
     s.onload=()=>{clearTimeout(timer);resolve();};s.onerror=()=>{clearTimeout(timer);s.remove();reject(Error("load"));};
     document.head.appendChild(s);
    });
    if(window.Hls?.isSupported?.())return window.Hls;
   }catch{}
  }
  throw Error("hls_unavailable");
 })().catch(e=>{hlsPromise=null;throw e;});
 return hlsPromise;
}
function safeStream(media){
 try{
  const u=new URL(media?.url);
  if(u.protocol!=="https:"||u.username||u.password||!["mp4","hls"].includes(media?.format))return null;
  if(!/\.(?:m3u8|mp4|mov)(?:[?#]|$)/i.test(u.href))return null;
  return u.href;
 }catch{return null;}
}
function tryInvisibleSwitch(key,token,playing,attempt,failed,why){
 if(serial!==token||!active||attempt>=3)return false;
 const category=validSourceKey(key)?key:null;
 if(!category)return false;
 const seen=new Set(failed);
 if(seen.has(category))return false;
 seen.add(category);
 const position=playing?.readyState===0?Number(currentPlan?.resumeAt)||0:Number.isFinite(playing?.currentTime)?playing.currentTime:0;
 pendingSwitch={attempt:attempt+1,failed:[...seen],resumeAt:Math.max(0,position),duration:Number(playing?.duration)||0,keepVideo:true};
 showStatus(t("当前线路不稳定，正在自动切换…","Stream unstable. Switching automatically…"));
 // Do not reload the website or reveal any source-selection UI.
 startPlayback();
 return true;
}
function validSkip(item,duration){
 if(!item||!["intro","recap","outro","postCredits","preview"].includes(item.type))return false;
 const start=Number(item.start),end=item.end==null?null:Number(item.end);
 return Number.isFinite(start)&&start>=0&&start<duration&&
   (end===null||Number.isFinite(end)&&end>start&&end<=duration+5);
}
function nextEpisode(auto=true){
 if(!prefs.autoNext||!active||active.kind!=="tv")return false;
 const info=active,index=info.episodes.indexOf(info.episode);
 if(index<0)return false;
 if(index+1<info.episodes.length){
  clearPlayback(true,true);
  info.episode=info.episodes[index+1];
  info.page=Math.floor((index+1)/episodesPerPage());
  saveSelection();renderEpisodes();
  showStatus(t("正在自动播放下一集…","Starting next episode…"));
  startPlayback();
  return true;
 }
 // Only advance into a verified catalogue season, never invent episode numbers.
 const season=info.seasons?.map(x=>x.number).filter(n=>n>info.season).sort((a,b)=>a-b)[0];
 if(Number.isInteger(season)){
  info.season=season;info.episode=1;info.page=0;info.episodes=[];
  saveSelection();
  lookup(true);
  return true;
 }
 return false;
}
function configureSkip(video,info,token,metadataReady){
 if(!Number.isInteger(info.episode))return;
 const tmdb=Number(info.tmdbId)||0,imdb=String(info.imdbId||"");
 if(!tmdb&&!/^tt\d{5,12}$/.test(imdb))return;
 const ac=new AbortController();skipAbort=ac;
 const state={segments:[],skipped:new Set(),lastManualSeek:0,lastTime:0,
   playingStartedAt:performance.now?.()||Date.now()};
 const handleSeek=()=>{
  state.lastManualSeek=Date.now();
 };
 const onTime=()=>{
  if(serial!==token||ac.signal.aborted||!prefs.autoSkip||video.paused||video.seeking)return;
  const now=Number(video.currentTime),duration=Number(video.duration);
  if(!Number.isFinite(now)||!Number.isFinite(duration)||Date.now()-state.lastManualSeek<2500)return;
  if(Math.abs(now-state.lastTime)>10){state.lastTime=now;return;}
  state.lastTime=now;
  for(const [index,item] of state.segments.entries()){
   const segmentEnd=item.end==null?duration:item.end;
   if(state.skipped.has(index)||now<item.start||now>=segmentEnd-0.4)continue;
   if(now>item.start+5&&item.type!=="outro")continue;
   if(item.type==="intro"||item.type==="recap"){
    state.skipped.add(index);
    try{video.currentTime=Math.min(segmentEnd+.15,duration-.15);}catch{}
    return;
   }
   // Never automatically cut off post-credit scenes or previews.
   if(item.type==="outro"&&!state.segments.some(x=>x.type==="postCredits"||x.type==="preview")&&
       duration-segmentEnd<=8){
    state.skipped.add(index);
    if(!nextEpisode())try{video.currentTime=Math.min(duration-.15,segmentEnd);}catch{}
    return;
   }
  }
 };
 video.addEventListener("seeking",handleSeek,{signal:ac.signal});
 video.addEventListener("timeupdate",onTime,{signal:ac.signal});
 const loadMarkers=async()=>{
  if(ac.signal.aborted||serial!==token)return;
  const duration=Number(video.duration);
  if(!Number.isFinite(duration)||duration<60||duration>86400)return;
  const u=new URL(ENDPOINT+"/api/skip/work/"+encodeURIComponent(info.id));
  for(const [k,v] of Object.entries({kind:info.kind,tmdb,imdb,season:info.season,
      episode:info.episode,duration:Math.round(duration)}))u.searchParams.set(k,String(v));
  try{
   const result=await json(u.href,ac.signal);
   if(ac.signal.aborted||serial!==token||!active||active.id!==info.id||active.season!==info.season||active.episode!==info.episode||!video.isConnected||
     result?.workId!==info.id||result?.kind!==info.kind||
     result?.episode!==info.episode||result?.season!==info.season)return;
   state.segments=Array.isArray(result.segments)?result.segments.filter(x=>validSkip(x,duration)): [];
   const outro=state.segments.find(x=>x.type==="outro"&&duration-(x.end??duration)<=8);
   if(outro&&!state.segments.some(x=>x.type==="preview"||x.type==="postCredits"))outroStarts.set(video,outro.start);
  }catch{}
 };
 if(metadataReady)loadMarkers();
 else video.addEventListener("loadedmetadata",loadMarkers,{once:true,signal:ac.signal});
}

async function startPlayback(){
 if(!active||!card()||!active.episodes.includes(active.episode))return;
 const info=active,remembered=resumeRecord(info);
 info.licenseCredit="";
 const plan=pendingSwitch||{attempt:0,failed:[],resumeAt:remembered?.position||0,duration:remembered?.duration||0,keepVideo:!!video};
 pendingSwitch=null;
 const target=new URL(route("play",info,info.episode));
 if(plan.failed.length)target.searchParams.set("skip",plan.failed.join(","));
 const url=target.toString(),prepared=takePrefetch(url,plan);
 if(prepared&&prepared===spare)spare=null;
 clearPlayback(plan.keepVideo===true);resolving=true;
 const ac=new AbortController();controller=ac;const token=++serial;
 currentPlan=plan;currentSource=null;boxAction(true);
 showStatus(t(plan.attempt?"正在重新匹配，稍后继续播放…":"正在准备播放…", "Preparing playback…"));
 try{
  // Ready results take the synchronous path to preserve Safari's play gesture.
  let body=prepared?.body,preparedPlayer=null;
  if(prepared){
   if(!body){
    const abort=()=>prepared.controller.abort();
    ac.signal.addEventListener("abort",abort,{once:true});
    try{body=await prepared.promise;}finally{ac.signal.removeEventListener("abort",abort);}
   }
   prepared.controller?.abort();
   if(ac.signal.aborted||serial!==token){disposePlayer(prepared);return;}
   preparedPlayer=prepared.player;
  }
  if(!body){
   body=await json(requestUrl(url),ac.signal,60000);
   if(body?.status==="ready")body=orderRoutes(body);
  }
  if(ac.signal.aborted||serial!==token||active!==info||!card())return;
  if(body?.status==="no_verified_stream")throw Error("no_verified_stream");
  if(body.ok!==true||body.status!=="ready"||!sameIdentity(body,info)||body.season!==info.season||body.episode!==info.episode)throw Error("wrong_episode");
  const src=safeStream(body.media);if(!src||plan.failed.includes(body.media.sourceKey))throw Error("bad_media");
  const episodeUrl=route("play",info,info.episode);
  if(body.alternate&&!plan.failed.includes(body.alternate.sourceKey)){
   spare={url:episodeUrl,at:prepared?.at||Date.now(),body:{...body,media:body.alternate,alternate:null}};
  }
  info.licenseCredit=typeof body.media.credit==="string"?body.media.credit.slice(0,300):"";
  const screen=card().querySelector(".mtk-playback-screen");
  const native=prepared?.native,metadataReady=!!native&&native.readyState>=1;
  const v=native||(video?.isConnected?video:document.createElement("video"));
  if(native){
   prepared.native=null;
   if(video&&video!==v){video.removeAttribute("src");video.load();}
  }
  if(v!==video||!v.isConnected){screen.replaceChildren();screen.appendChild(v);}video=v;
  v.controls=true;v.playsInline=true;v.preload="metadata";v.playbackRate=prefs.rate;
  v.setAttribute("webkit-playsinline","");v.setAttribute("aria-label",info.title+" "+episodeLabel(info.episode));
  const sourceKey=body.media.sourceKey;currentSource=sourceKey;
  videoIdentity={id:info.id,season:info.season,episode:info.episode};
  const events=new AbortController();videoEvents=events;
  const on=(name,fn,once=false)=>v.addEventListener(name,fn,{signal:events.signal,once});
  let started=false,wantsPlay=true,seekUntil=0,networkRetries=0,mediaRetries=0,durationWarning=false;
  let stalls=0,standbyTimer=null,playStarted=Date.now(),lastStandby=0;
  function prepareStandby(){
   if(serial!==token||!wantsPlay||v.paused||v.seeking||!networkPolicy().enabled||!validSourceKey(sourceKey)||
     plan.attempt>=3||Date.now()-lastStandby<30000||spare&&Date.now()-spare.at<FRESH_MS)return;
   lastStandby=Date.now();
   const skip=[...plan.failed,sourceKey],target=new URL(episodeUrl);
   target.searchParams.set("skip",skip.join(","));
   const entry={url:episodeUrl,controller:new AbortController(),at:Date.now(),body:null};
   spare=entry;
   entry.promise=json(target.href,entry.controller.signal,16000).then(result=>{
    if(entry.controller.signal.aborted||!verified(result,info,info.episode)||skip.includes(result.media.sourceKey))return null;
    entry.at=Date.now();entry.body={...result,alternate:null};return entry.body;
   }).catch(()=>null);
  }
  events.signal.addEventListener("abort",()=>clearTimeout(standbyTimer),{once:true});
  navigator.connection?.addEventListener?.("change",()=>{
   if(hls)Object.assign(hls.config,bufferSettings(stalls));
  },{signal:events.signal});
  const cancelStall=()=>{clearTimeout(stallTimer);stallTimer=null;clearTimeout(standbyTimer);standbyTimer=null;};
  function recover(why){
   if(serial!==token||document.hidden)return;
   noteRoute(sourceKey,16000);
   if(!tryInvisibleSwitch(sourceKey,token,v,plan.attempt,plan.failed,why))
    showStatus(t("播放暂时中断，可点击“重新匹配”再试。","Playback interrupted. Try another stream."),"error");
  }
  function watchStall(initial=false){
   cancelStall();if(document.hidden||!wantsPlay||v.seeking||Date.now()<seekUntil)return;
   standbyTimer=setTimeout(prepareStandby,initial?3000:1400);
   stallTimer=setTimeout(()=>{
    stallTimer=null;
    if(serial!==token||document.hidden||!wantsPlay||v.seeking||Date.now()<seekUntil)return;
    if(initial&&!started||!v.paused&&v.readyState<3)recover(initial?"startup":"buffer");
   },stallDelay(initial,stalls));
  }
  on("ended",()=>{saveWatchProgress(true);videoIdentity=null;nextEpisode();});
  on("timeupdate",()=>{
   if(serial!==token)return;
   if(v.currentTime>0)lastProgress=v.currentTime;
   if(Date.now()-lastSaved>=5000)saveWatchProgress();prefetchNext(v,info);
  });
  const resume=()=>{
   if(serial!==token)return;
   let position=Number(plan.resumeAt)||0;
   if(position>0&&Number.isFinite(v.duration)&&v.duration>1){
    if(plan.duration>0&&Math.abs(v.duration-plan.duration)>Math.max(30,plan.duration*.03))durationWarning=true;
    position=Math.min(position,Math.max(0,v.duration-5));
    try{v.currentTime=position;}catch{}
   }
   v.playbackRate=prefs.rate;
  };
  if(metadataReady)resume();else on("loadedmetadata",resume,true);
  on("waiting",()=>{
   if(v.paused||v.seeking||stallTimer)return;
   if(started){
    stalls++;noteRoute(sourceKey,Math.min(14000,4000+stalls*2000));
    if(hls)Object.assign(hls.config,bufferSettings(stalls));
   }
   watchStall(!started);
  });
  on("stalled",()=>{if(!v.paused&&!v.seeking&&!stallTimer)watchStall(!started);});
  on("playing",()=>{
   if(!started)noteRoute(sourceKey,Date.now()-playStarted);
   started=true;wantsPlay=true;cancelStall();showStatus(durationWarning?
    t("已继续播放，当前版本时长不同，请核对进度。","Resumed; this edition has a different duration. Check the position."):t("正在播放","Playing"),"success");});
  on("pause",()=>{wantsPlay=false;cancelStall();saveWatchProgress();});
  on("play",()=>{if(!wantsPlay&&!started)playStarted=Date.now();wantsPlay=true;watchStall(!started);});
  on("seeking",()=>{seekUntil=Date.now()+3000;cancelStall();});
  on("seeked",()=>{seekUntil=0;if(!v.paused&&v.readyState<3)watchStall(!started);});
  on("ratechange",()=>{if([.75,1,1.25,1.5,1.75,2].includes(v.playbackRate)){prefs.rate=v.playbackRate;savePrefs();const select=card()?.querySelector(".mtk-playback-rate");if(select)select.value=String(prefs.rate);}});
  on("error",()=>recover("video_error"));
  document.addEventListener("visibilitychange",()=>{
   if(document.hidden){cancelStall();saveWatchProgress();cancelPrefetch();}
   else if(wantsPlay&&!v.paused&&v.readyState<3)watchStall(!started);
  },{signal:events.signal});
  configureSkip(v,{id:info.id,kind:info.kind,tmdbId:info.tmdbId,imdbId:info.imdbId,season:info.season,episode:info.episode},token,metadataReady);
  if(typeof CustomEvent!=="undefined"&&typeof document.dispatchEvent==="function")
   document.dispatchEvent(new CustomEvent("liangyou:player-video",{detail:{video:v,info:{id:info.id,title:info.title,originalTitle:info.originalTitle,year:info.year,kind:info.kind,season:info.season,episode:info.episode}}}));
  if(body.media.format==="hls"&&(preparedPlayer||!v.canPlayType("application/vnd.apple.mpegurl"))){
   if(body.media.cors!==true)throw Error("cors");
   const Hls=preparedPlayer?window.Hls:await loadHls();if(serial!==token||!v.isConnected)return;
   hls=preparedPlayer||new Hls({enableWorker:true,...bufferSettings()});const player=hls;
   if(preparedPlayer){clearTimeout(prepared.limit);prepared.player=null;}
   player.on(Hls.Events.ERROR,(_,data)=>{
    if(!data?.fatal||serial!==token)return;
    if(data.type===Hls.ErrorTypes.NETWORK_ERROR&&networkRetries++<1){player.startLoad();watchStall(!started);return;}
    if(data.type===Hls.ErrorTypes.MEDIA_ERROR&&mediaRetries++<1){player.recoverMediaError();watchStall(!started);return;}
    recover("hls_error");
   });
   if(!preparedPlayer)player.loadSource(src);
   player.attachMedia(v);
  }else if(!native){v.src=src;v.load();}
  if(serial===token){
   const restart=card()?.querySelector(".mtk-playback-restart");if(restart)restart.hidden=false;
   watchStall(true);
   v.play().catch(error=>{if(serial!==token)return;
     if(error?.name==="NotSupportedError"){recover("unsupported");return;}
     wantsPlay=false;cancelStall();showStatus(t("点击视频中的播放按钮开始观看。","Tap the video play control to start."));});
  }
 }catch(e){
  if(ac.signal.aborted||serial!==token||active!==info)return;
  if(video&&currentSource&&spare&&tryInvisibleSwitch(currentSource,token,video,plan.attempt,plan.failed,"setup"))return;
  if(!video)resetStage();
  const unavailable=e?.message==="no_verified_stream";
  showStatus(unavailable?t("当前没有通过验证的可播放线路，请点击重新匹配。","No verified stream. Please retry."):
   t("这集暂时无法播放，请点击重新匹配。","This episode is temporarily unavailable. Please retry."),"error");
 }finally{disposePlayer(prepared);if(serial===token){resolving=false;boxAction(info.episodes.includes(info.episode));}}
}

function mount(info){
 stopMetadata();clearPlayback();
 document.querySelectorAll("#media-dialog .mtk-playback").forEach(x=>x.remove());
 active=null;
 if(info?.section!=="watch"||!idValid(info))return;
 const toolkit=dialog.querySelector(".mi-toolkit");
 const anchor=toolkit?.querySelector(".mtk-details:last-of-type");
 if(!toolkit)return;
 const remembered=restoreSelection(info);
 const canonicalId=canonical(info),kind=canonicalId?canonicalId[1]:info.kind==="movie"?"movie":"tv";
 const inferredSeason=seasonFromTitle(info.title);
 const fixedSeason=!canonicalId&&inferredSeason>1;
 active={id:String(info.id),title:String(info.title||""),originalTitle:String(info.originalTitle||""),
  year:String(info.year||"").slice(0,4),kind,imdbId:String(info.imdbId||""),
  tmdbId:canonicalId?Number(canonicalId[2]):Number(info.tmdbId)||null,
  season:kind==="movie"?1:fixedSeason?inferredSeason:remembered.season,
  episode:kind==="movie"?1:remembered.episode,fixedSeason,
  episodes:[],seasons:[],page:0};
 const wrap=document.createElement("div");wrap.innerHTML=playbackHtml(active);
 const node=wrap.firstElementChild;
 if(anchor)anchor.insertAdjacentElement("afterend",node);else toolkit.appendChild(node);
 lookup();
}
// Re-anchor the selected episode when switching between mobile and desktop layouts.
const mobileSize=window.matchMedia?.("(max-width:650px)");
mobileSize?.addEventListener?.("change",()=>{
 if(!active||!card())return;
 const selectedIndex=active.episodes.indexOf(active.episode);
 active.page=Math.max(0,Math.floor(Math.max(0,selectedIndex)/episodesPerPage()));
 renderEpisodes();
});
root.addEventListener("liangyou:media-detail",e=>mount(e.detail));
dialog.addEventListener("close",()=>{if(dialog.open)return;stopMetadata();clearPlayback();active=null;});
function reconsiderWarmth(){
 cancelPrefetch();spare?.controller?.abort();spare=null;
 if(!video)prepareCurrent();
}
window.addEventListener("pagehide",()=>{saveWatchProgress();cancelPrefetch();spare?.controller?.abort();spare=null;});
document.addEventListener("visibilitychange",reconsiderWarmth);
let lastNetwork=networkPolicy();
navigator.connection?.addEventListener?.("change",()=>{
 const policy=networkPolicy();
 if(lastNetwork.group!==policy.group||lastNetwork.warm!==policy.warm||lastNetwork.enabled!==policy.enabled)
  reconsiderWarmth();
 lastNetwork=policy;
});
window.addEventListener("offline",reconsiderWarmth);
dialog.addEventListener("change",e=>{
 if(!active)return;
 if(e.target.matches(".mtk-playback-rate")){prefs.rate=Number(e.target.value);savePrefs();if(video)video.playbackRate=prefs.rate;return;}
 if(e.target.matches(".mtk-playback-preload")){
  prefs.preload=e.target.value;savePrefs();reconsiderWarmth();return;
 }
 if(e.target.matches(".mtk-playback-autonext")){prefs.autoNext=e.target.checked;savePrefs();if(!prefs.autoNext&&video)cancelPrefetch();return;}
 if(e.target.matches(".mtk-playback-autoskip")){prefs.autoSkip=e.target.checked;savePrefs();return;}
 if(e.target.matches(".mtk-playback-page-select")){
   const page=Number(e.target.value);
   const max=Math.ceil(active.episodes.length/episodesPerPage());
   if(Number.isInteger(page)&&page>=0&&page<max){active.page=page;renderEpisodes();}
   return;
 }
 if(!e.target.matches(".mtk-playback-season"))return;
 const n=Number(e.target.value);if(!inRange(n,60)||n===active.season)return;
 active.season=n;active.episode=1;active.page=0;active.episodes=[];saveSelection();lookup();
});
dialog.addEventListener("click",e=>{
 if(!active)return;
 const ep=e.target.closest("[data-mtk-episode]");
 if(ep&&inRange(ep.dataset.mtkEpisode,3000)){
  clearPlayback();active.episode=Number(ep.dataset.mtkEpisode);saveSelection();renderEpisodes();resetStage();
  boxAction(true);
  showStatus(resumeCaption(active));prepareCurrent();return;
 }
 const page=e.target.closest("[data-mtk-page]");
 if(page){const n=Number(page.dataset.mtkPage);active.page=Math.max(0,active.page+(n===1?1:-1));renderEpisodes();return;}
 if(e.target.closest(".mtk-playback-switch")){
  if(resolving)return;
  if(video&&currentSource){pendingSwitch={attempt:0,failed:[currentSource],resumeAt:video.currentTime||0,duration:video.duration||0,keepVideo:true};startPlayback();}
  else if(active.episodes.includes(active.episode))startPlayback();else lookup();
 }
 if(e.target.closest(".mtk-playback-restart")){
  if(resolving)return;
  if(video&&video.readyState>=1){video.currentTime=0;video.play().catch(()=>{});}
  else{pendingSwitch={attempt:0,failed:[],resumeAt:0,duration:0,keepVideo:!!video};startPlayback();}
 }
 if(e.target.closest(".mtk-playback-start")&&!resolving)startPlayback();
 if(e.target.closest(".mtk-playback-retry"))lookup(false,true);
});
})();
