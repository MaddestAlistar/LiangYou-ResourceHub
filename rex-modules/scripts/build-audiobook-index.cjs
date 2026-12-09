/* Build an optional public catalog; never publish an empty/partial replacement. Node >=20, no dependencies. */
"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),dns=require("node:dns/promises"),net=require("node:net");
const root=path.resolve(__dirname,"../.."),modulePath=path.join(root,"rex-modules/liangyou-audiobook.js"),out=path.join(root,"rex-modules/catalog/audiobook-index.json");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let appleQueue=Promise.resolve(),lastApple=0;
function appleThrottle(){const job=appleQueue.then(async()=>{await sleep(Math.max(0,3200-(Date.now()-lastApple)));lastApple=Date.now();});appleQueue=job.catch(()=>{});return job;}
function privateIP(ip){
 if(net.isIP(ip)===4){const a=ip.split(".").map(Number);return a[0]===0||a[0]===10||a[0]===127||a[0]>=224||a[0]===169&&a[1]===254||a[0]===172&&a[1]>=16&&a[1]<=31||a[0]===192&&a[1]===168||a[0]===100&&a[1]>=64&&a[1]<=127;}
 return net.isIP(ip)===6&&(/^(?:fc|fd|fe8|fe9|fea|feb|ff|::)/i.test(ip));
}
async function safeURL(raw){
 const u=new URL(raw);if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port&&u.port!=="443"&&u.port!=="80")throw Error("unsafe URL");
 const host=u.hostname.replace(/^\[|\]$/g,"");if(host==="localhost"||host.endsWith(".local")||!host.includes("."))throw Error("nonpublic host");
 const a=await dns.lookup(host,{all:true});if(!a.length||a.some(x=>privateIP(x.address)))throw Error("nonpublic IP");
 return u;
}
async function request(raw,options={}){
 let u=new URL(raw);for(const [k,v] of Object.entries(options.params||{}))u.searchParams.set(k,String(v));
 for(let i=0;i<5;i++){
  u=await safeURL(u.href);if(u.hostname==="itunes.apple.com")await appleThrottle();
  const response=await fetch(u,{headers:{Accept:options.decodable===false?"application/rss+xml, application/xml, text/xml, */*":"application/json", "User-Agent":"LiangYouAudiobookCatalog/1.0"},redirect:"manual",signal:AbortSignal.timeout(15000)});
  if(response.status>=300&&response.status<400&&response.headers.get("location")){await response.body?.cancel();u=new URL(response.headers.get("location"),u);continue;}
  if(!response.ok){await response.body?.cancel();throw Error("HTTP "+response.status);}
  const reader=response.body?.getReader();if(!reader)throw Error("empty body");
  const parts=[];let size=0,max=options.decodable===false?4000000:12000000;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max)throw Error("response too large");parts.push(value);}}finally{await reader.cancel().catch(()=>{});}
  const body=Buffer.concat(parts).toString("utf8");
  return {data:options.decodable===false?body:JSON.parse(body)};
 }
 throw Error("too many redirects");
}
function runtime(Widget){
 const source=fs.readFileSync(modulePath,"utf8");const context=vm.createContext({Widget,console:{warn(){},log(){}},setTimeout,clearTimeout});
 new vm.Script(source,{filename:"liangyou-audiobook.js"}).runInContext(context,{timeout:10000});
 return vm.runInContext("({meta:WidgetMetadata,catalog:ly152Catalog,story:loadStoryV152,group:ly152Group,detail:lyDetailV152,format:ly153Format})",context);
}
const cache=new Map();function makeWidget(get,req){return {storage:{get:k=>cache.get(k),set:(k,v)=>cache.set(k,v)},http:{get,request:({url,...opts})=>req(url,opts)}};}
function readOld(){try{return JSON.parse(fs.readFileSync(out,"utf8"));}catch{return null;}}
function categories(items){return Object.fromEntries(["longfiction","cultivation","urban"].map(k=>[k,items.filter(x=>x.lyCategory===k).length]));}
function compact(x){
 const o={};for(const k of ["id","link","type","mediaType","title","subtitle","coverRatio","posterPath","coverUrl","detailPoster","backdropPath","lyCategory","lyTrackCount","lyFeed","lyAuthor","lyAlternates"])if(x[k]!==undefined)o[k]=x[k];return o;
}
async function selfTest(){
 const rows=[
 {collectionId:1,collectionName:"《天界修仙》玄幻小说",trackCount:100,feedUrl:"https://example.org/a"},
 {collectionId:2,collectionName:"《天界修仙》有声小说",trackCount:90,feedUrl:"https://example.org/b"},
 {collectionId:3,collectionName:"《都市仙尊》都市修仙",trackCount:80,feedUrl:"https://example.org/c"},
 {collectionId:4,collectionName:"《长河》长篇小说",trackCount:70,feedUrl:"https://example.org/d"},
 {collectionId:5,collectionName:"三国演义 评书",trackCount:120,feedUrl:"https://example.org/e"}];
 const mock=async(url)=>{if(url.includes("itunes"))return {data:{results:rows}};if(url.includes("advancedsearch"))return {data:{response:{docs:[]}}};return {data:{books:[]}};};
 const f=runtime(makeWidget(mock,mock)),a=await f.catalog(),c=categories(a);
 if(f.meta.modules.length!==31||Object.values(c).some(n=>n!==1)||!a.some(x=>x.lyAlternates?.length===1)||new Set(a.map(x=>x.id)).size!==a.length)throw Error("catalog regression");
 console.log("Self-test OK",c);
}
async function main(){
 if(process.argv.includes("--self-test"))return selfTest();
 const f=runtime(makeWidget(request,request)),old=readOld();
 let fiction=await f.catalog(),story=[];
 for(let page=1;page<=6;page++){try{story=story.concat(await f.story({page}));}catch(e){console.warn("Story page "+page+": "+e.message);}}
 // Keep last successful works if an external API returns fewer entries.
 if(old&&Array.isArray(old.fiction)&&old.fiction.length>fiction.length)fiction=f.group(fiction.concat(old.fiction)).filter(x=>x.lyCategory&&x.lyCategory!=="story");
 if(old&&Array.isArray(old.story)&&old.story.length>story.length)story=story.concat(old.story);
 story=f.group(story);
 const counts=categories(fiction);
 if(Object.values(counts).some(n=>n<3)||story.length<8)throw Error("Catalog below minimum coverage; old file left untouched: "+JSON.stringify({counts,story:story.length}));
 // Validate a bounded sample of real public chapter metadata, not claimed full playback tests.
 const health=[];for(const k of ["longfiction","cultivation","urban","story"]){
  const candidates=(k==="story"?story:fiction.filter(x=>x.lyCategory===k)).slice(0,3);
  for(const x of candidates){try{const d=await f.detail(x.id);health.push({id:x.id,publicChapters:(d.tracks||[]).length,checkedAt:Date.now()});}catch(e){health.push({id:x.id,publicChapters:null,checkedAt:Date.now(),status:"not-confirmed"});}}
 }
 const data={schema:1,generatedAt:Date.now(),fiction:fiction.map(compact),story:story.map(compact),counts,health};
 fs.mkdirSync(path.dirname(out),{recursive:true});const temp=out+".tmp";fs.writeFileSync(temp,JSON.stringify(data));fs.renameSync(temp,out);
 console.log("Catalog generated:",counts,"story",story.length,"sample checks",health.length);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
