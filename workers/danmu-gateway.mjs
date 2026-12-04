// Independent LiangYou danmu gateway. No upstream credentials in repository.
const headers={"content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
const error=(status,message)=>json({success:false,errorCode:status,errorMessage:message},status);
const norm=s=>String(s??"").normalize("NFKC").replace(/\s+from\s+[^\s]+$/i,"").replace(/^〖[^〗]+〗\s*/,"").replace(/^\[[^\]]+\]\s*/,"").replace(/\s+/g,"").toLowerCase();
const validId=x=>typeof x==="number"?Number.isSafeInteger(x)&&x>=0:/^\d{1,16}$/.test(String(x??""));
const title=x=>String(x?.animeTitle??"");
const ep=x=>String(x?.episodeTitle??"");
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const accessHashes=new Set(["73fd74ea15add3476ae92ff430a25516e33fdca385edec2f5360c492d7a066c0","fa8c1e8be781fc2426cfbe69a5085a0edb5d60138924aace6cbcb560963f5531","aa0d0f03106614a8dd74db9f6c2ddf0a83283d2af26fef855ad685e0d467d39e"]);
async function auth(t,c){if(t===c.token)return true;if(!/^[A-Za-z0-9_-]{22,100}$/.test(t||""))return false;const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return accessHashes.has(Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,"0")).join(""));}
const countComments=x=>x?.xml?(x.xml.match(/<d\s/g)||[]).length:Array.isArray(x?.j?.comments)?x.j.comments.length:Array.isArray(x?.j)?x.j.length:0;
let configPromise;
async function config(env){
 if(!env.DANMU_PRIVATE_KEY||!env.DANMU_CIPHERTEXT)return null;
 if(!configPromise)configPromise=(async()=>{
  const key=await crypto.subtle.importKey("pkcs8",b64(env.DANMU_PRIVATE_KEY),{name:"RSA-OAEP",hash:"SHA-256"},false,["decrypt"]);
  const raw=await crypto.subtle.decrypt({name:"RSA-OAEP"},key,b64(env.DANMU_CIPHERTEXT));
  const c=JSON.parse(new TextDecoder().decode(raw));
  if(!Array.isArray(c.sources)||c.sources.length!==2||!c.token||c.token.length<24)throw Error("invalid configuration");
  for(const s of c.sources){const u=new URL(s);if(u.protocol!=="https:"||u.username||u.password||u.search||u.hash)throw Error("invalid upstream");}
  return c;
 })().catch(e=>{configPromise=null;throw e});
 return configPromise;
}
function route(p){return p.replace(/^\/(?:(?:api\/v2\/|api\/|v2\/))*(?=(?:search\/|match$|bangumi\/|comment(?:\/|$)))/,"/api/v2/");}
function allowed(p,m){return m==="POST"&&p==="/api/v2/match"||m==="GET"&&(/^\/api\/v2\/(?:search\/(?:anime|episodes)|bangumi\/\d+|comment\/\d+)$/.test(p));}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname==="/"||u.pathname==="/health"){
  let ready=false;try{ready=Boolean(await config(env))}catch{}
  const status={name:"LiangYou Danmu",ready,mode:"dual-source",api:"v2"};
  if(ready&&u.pathname==="/health"&&u.searchParams.get("probe")==="1"){
   try{const obj=env.DANMU_MAP.get(env.DANMU_MAP.idFromName("gateway-v1"));const r=await obj.fetch("https://internal/diagnostic");status.diagnostic=await r.json();}catch{status.diagnostic={available:false};}
  }
  return json(status);
 }
 let c;try{c=await config(env)}catch{return error(503,"Configuration unavailable");}
 if(!c)return error(503,"Not configured");
 const first=u.pathname.split("/")[1];
 if(await auth(first,c)){
  u.pathname=u.pathname.slice(first.length+1)||"/";
  if(u.pathname==="/")return json({name:"LiangYou Danmu",ready:true,mode:"dual-source",api:"v2"});
 }else if(!await auth((req.headers.get("authorization")||"").replace(/^Bearer /,""),c))return error(401,"Access token required");
 const p=route(u.pathname);
 if(!allowed(p,req.method))return error(404,"Unsupported read-only API");
 if(u.search.length>2048)return error(400,"Query too long");
 // Only documented client inputs; no arbitrary URL proxy or admin endpoints.
 if(u.searchParams.has("url"))return error(400,"Unsupported parameter");
 if(u.searchParams.has("segmentflag")){if(!["0","false",""].includes(u.searchParams.get("segmentflag")))return error(400,"Segmented comments are not supported; request full comments");u.searchParams.delete("segmentflag");}
 let body=null;
 if(req.method==="POST"){
  const raw=await req.text();if(raw.length>8192)return error(413,"Request too large");
  try{body=JSON.parse(raw)}catch{return error(400,"Invalid JSON");}
  if(typeof body.fileName!=="string"||!body.fileName.trim()||body.fileName.length>512)return error(400,"fileName required");
  body={fileName:body.fileName};
 }
 try{
  const obj=env.DANMU_MAP.get(env.DANMU_MAP.idFromName("gateway-v1"));
  return await obj.fetch("https://internal"+p+u.search,{method:req.method,body:body?JSON.stringify(body):undefined,headers:{"content-type":"application/json"}});
 }catch{return error(502,"Gateway temporarily unavailable");}
}};
export class DanmuMap {
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.sql=ctx.storage.sql;this.sql.exec("CREATE TABLE IF NOT EXISTS ids (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, source INTEGER NOT NULL, original TEXT NOT NULL, meta TEXT NOT NULL, UNIQUE(kind,source,original))");}
 async upstream(c,s,p,query="",body=null){
  const base=c.sources[s].replace(/\/+$/,"");
  try{
   const opts={method:body?"POST":"GET",body:body?JSON.stringify(body):undefined,headers:{"accept":"application/json, application/xml, text/xml","user-agent":"LiangYou-Danmu/1.0",...(body?{"content-type":"application/json"}:{})},redirect:"manual",signal:AbortSignal.timeout(p.startsWith("/api/v2/comment")?30000:18000)};
   let current=new URL(base+p+query),r;
   for(let i=0;i<3;i++){
    r=await fetch(current,opts);
    if(![301,302,303,307,308].includes(r.status))break;
    const target=r.headers.get("location");
    if(!target)return {failure:"redirect without destination"};
    const next=new URL(target,current);
    if(next.origin!==current.origin||!next.pathname.startsWith(new URL(base).pathname+"/")||next.username||next.password)return {failure:"redirect outside configured API"};
    current=next;
   }
   if(!r.ok)return {failure:r.status};
   const t=await r.text();
   if(p.startsWith("/api/v2/comment")&&/^\s*(?:<\?xml[^>]*>\s*)?<i[>\s]/i.test(t))return {xml:t,ct:"application/xml; charset=utf-8"};
   try{const j=JSON.parse(t);return j&&typeof j==="object"&&j.success!==false?{j}: {failure:"upstream rejected response"};}catch{return {failure:"invalid response format"};}
  }catch(e){const msg=String(e?.message||"");return {failure:e?.name==="TimeoutError"||e?.name==="AbortError"?"timeout":/connection|socket|disconnect|reset/i.test(msg)?"connection interrupted":/limit|subrequest/i.test(msg)?"worker request limit":/fetch|network/i.test(msg)?"fetch failed":"network error",errorType:String(e?.name||"Error").replace(/[^A-Za-z]/g,"").slice(0,40)};}
 }
 async comments(c,s,id,query,videoUrl){
  const q=new URLSearchParams(query);if(!q.has("format"))q.set("format","json");
  let a=await this.upstream(c,s,"/api/v2/comment/"+id,"?"+q);
  if(countComments(a)||[401,403,429].includes(a?.failure))return a;
  if(typeof videoUrl==="string"&&(/^(https:\/\/|local:)/i.test(videoUrl))&&videoUrl.length<2000){
   // URL comes only from an upstream search result, never directly from a client.
   q.set("url",videoUrl);
   const b=await this.upstream(c,s,"/api/v2/comment","?"+q);
   if(countComments(b))return b;
   if(!a?.j&&!a?.xml)return {...b,primaryFailure:a?.failure??"empty"};
  }
  return a;
 }
 save(kind,s,orig,meta){
  if(!validId(orig))return null;
  const previous=this.sql.exec("SELECT meta FROM ids WHERE kind=? AND source=? AND original=?",kind,s,String(orig)).toArray()[0];
  const value=JSON.stringify({...(previous?JSON.parse(previous.meta):{}),...Object.fromEntries(Object.entries(meta).filter(([k,v])=>v!==""&&v!=null))});
  this.sql.exec("INSERT INTO ids(kind,source,original,meta) VALUES(?,?,?,?) ON CONFLICT(kind,source,original) DO UPDATE SET meta=excluded.meta",kind,s,String(orig),value);
  return this.sql.exec("SELECT id FROM ids WHERE kind=? AND source=? AND original=?",kind,s,String(orig)).one().id;
 }
 get(kind,id){const row=this.sql.exec("SELECT source,original,meta FROM ids WHERE kind=? AND id=?",kind,Number(id)).toArray()[0];return row?{...row,meta:JSON.parse(row.meta)}:null;}
 rewrite(j,s,context={}){
  const walk=(v,parent)=>{
   if(Array.isArray(v))return v.map(x=>walk(x,parent));
   if(!v||typeof v!=="object")return v;
   const m={animeTitle:title(v)||parent.animeTitle||"",episodeTitle:ep(v)||parent.episodeTitle||"",episodeNumber:String(v.episodeNumber??""),url:typeof v.url==="string"?v.url:"",type:String(v.type??parent.type??""),animeId:validId(v.animeId)?String(v.animeId):parent.animeId||"",query:context.query||parent.query||""};
   const out={};
   for(const [k,x] of Object.entries(v)){
    if(k==="animeId"||k==="bangumiId"){const id=this.save("anime",s,x,{...m,episodeTitle:"",episodeNumber:"",url:""});out[k]=id===null?x:k==="bangumiId"?String(id):id;}
    else if(k==="episodeId"){const id=this.save("episode",s,x,m);out[k]=id===null?x:id;}
    else out[k]=walk(x,m);
   }
   return out;
  };return walk(j,context);
 }
 async alternate(c,row,kind){
  const s=1-row.source,m=row.meta;
  if(!m.animeTitle)return null;
  const keyword=m.query||m.animeTitle.replace(/\s+from\s+[^\s]+$/i,"");
  const param=new URLSearchParams({anime:keyword});
  const a=await this.upstream(c,s,"/api/v2/search/episodes","?"+param);
  const groups=Array.isArray(a?.j?.animes)?a.j.animes:[];
  const same=groups.filter(g=>norm(title(g))===norm(m.animeTitle)&&(!m.type||!g.type||g.type===m.type));
  if(kind==="anime"){const ids=[...new Set(same.map(g=>g.animeId).filter(validId))];return ids.length===1?{s,id:ids[0]}:null;}
  let hits=same.flatMap(g=>Array.isArray(g.episodes)?g.episodes:[]);
  const exact=m.url?hits.filter(e=>e.url===m.url):[];
  hits=exact.length?exact:hits.filter(e=>norm(ep(e))===norm(m.episodeTitle)&&Boolean(m.episodeTitle));
  const ids=[...new Set(hits.map(e=>e.episodeId).filter(validId))];return ids.length===1?{s,id:ids[0],url:hits.find(e=>String(e.episodeId)===String(ids[0]))?.url}:null;
 }
 async fetch(req){
  let c;try{c=await config(this.env)}catch{return error(503,"Configuration unavailable");}
  if(!c)return error(503,"Not configured");
  const u=new URL(req.url),p=u.pathname;
  if(p==="/diagnostic"){
   const previous=await this.ctx.storage.get("initial-diagnostic-v4");
   if(previous)return json(previous);
   if(!this.diagnostic){
    this.diagnostic=(async()=>{
     const sources=await Promise.all([0,1].map(async s=>{
      const query="?"+new URLSearchParams({keyword:"凡人修仙传"});
      const a=await this.upstream(c,s,"/api/v2/search/anime",query);
      const groups=Array.isArray(a?.j?.animes)?a.j.animes:[];
      const work=groups.find(g=>validId(g.animeId)&&/动漫|动画/.test(g.type||""))||groups.find(g=>validId(g.animeId));
      const detail=a?.failure??(a?.j?"HTTP 200 search":"empty");
      let match=null,b=null,d=null,mapping=false;
      if(work){
       try{
        const mapped=this.rewrite({animes:[work]},s,{query:"凡人修仙传"});
        mapping=Boolean(this.get("anime",mapped.animes[0].animeId));
       }catch(e){mapping=false;}
       b=await this.upstream(c,s,"/api/v2/bangumi/"+work.animeId);
       const episodes=b?.j?.bangumi?.episodes||[];
       match=episodes.find(e=>validId(e.episodeId)&&/^第?0?1[集话話]?$/.test(norm(ep(e))))||episodes.find(e=>validId(e.episodeId));
       if(match)d=await this.comments(c,s,match.episodeId,"?format=json&duration=true",match.url);
      }
      const count=countComments(d);
      return {line:s+1,search:Boolean(groups.length),matched:Boolean(match),mapping,comments:count>0,count,detail,detailStage:b?.failure??(b?.j?"HTTP 200 details":"not reached"),commentDetail:d?.failure??(d?.xml?"XML":d?.j?"JSON":"no match"),primaryFailure:d?.primaryFailure??null,errorType:d?.errorType??null};
     }));
     const result={sources,checkedAt:new Date().toISOString()};
     await this.ctx.storage.put("initial-diagnostic-v4",result);
     return result;
    })().finally(()=>{this.diagnostic=null;});
   }
   return json(await this.diagnostic);
  }
  if(!allowed(p,req.method))return error(404,"Unsupported read-only API");
  if(p.includes("/search/")||p.endsWith("/match")){
   const body=req.method==="POST"?await req.json():null;
   const field=p.endsWith("/match")?"matches":"animes",context={query:u.searchParams.get("keyword")||u.searchParams.get("anime")||""};
   let empty=null;
   for(const s of [0,1]){
    const a=await this.upstream(c,s,p,u.search,body);
    if(!Array.isArray(a?.j?.[field]))continue;
    if(a.j[field].length&&(field!=="matches"||a.j.isMatched!==false))return json(this.rewrite(a.j,s,context));
    empty=a.j;
   }
   return empty?json(empty):error(502,"Both sources unavailable");
  }
  const kind=p.includes("/bangumi/")?"anime":"episode";
  const row=this.get(kind,p.split("/").pop());if(!row)return error(404,"Unknown ID; search or match again");
  const base=kind==="anime"?"/api/v2/bangumi/":"/api/v2/comment/";
  let a=kind==="episode"?await this.comments(c,row.source,row.original,u.search,row.meta.url):await this.upstream(c,row.source,base+row.original,u.search);
  const good=x=>kind==="anime"?Boolean(x?.j?.bangumi):countComments(x)>0;
  let chosen=row.source;
  if(!good(a)){
   const alt=await this.alternate(c,row,kind);
   if(alt){const b=kind==="episode"?await this.comments(c,alt.s,alt.id,u.search,alt.url):await this.upstream(c,alt.s,base+alt.id,u.search);if(good(b)){a=b;chosen=alt.s;}}
  }
  if(!a||a.failure)return error(502,"Upstream unavailable; no verified fallback");
  if(kind==="anime")return a.j?.bangumi?json(this.rewrite(a.j,chosen,row.meta)):error(404,"No verified work match");
  if(a.xml)return new Response(a.xml,{headers:{"content-type":a.ct,"cache-control":"no-store"}});
  return a.j?json(a.j):error(502,"No verified comments");
 }
}
