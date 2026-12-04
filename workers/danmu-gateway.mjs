// Independent LiangYou danmu gateway. No upstream credentials in repository.
const headers={"content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
const error=(status,message)=>json({success:false,errorCode:status,errorMessage:message},status);
const norm=s=>String(s??"").normalize("NFKC").replace(/\s+from\s+[^\s]+$/i,"").replace(/^〖[^〗]+〗\s*/,"").replace(/^\[[^\]]+\]\s*/,"").replace(/\s+/g,"").toLowerCase();
const validId=x=>typeof x==="number"?Number.isSafeInteger(x)&&x>=0:/^\d{1,16}$/.test(String(x??""));
const title=x=>String(x?.animeTitle??"");
const ep=x=>String(x?.episodeTitle??"");
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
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
function route(p){return p.replace(/^\/(?:api\/)?(?:v2\/)?(?=(?:search\/|match$|bangumi\/|comment(?:\/|$)))/,"/api/v2/");}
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
 const prefix="/"+c.token;
 if(u.pathname.startsWith(prefix+"/"))u.pathname=u.pathname.slice(prefix.length);
 else if(req.headers.get("authorization")!=="Bearer "+c.token)return error(401,"Access token required");
 const p=route(u.pathname);
 if(!allowed(p,req.method))return error(404,"Unsupported read-only API");
 if(u.search.length>2048)return error(400,"Query too long");
 // Only documented client inputs; no arbitrary URL proxy or admin endpoints.
 if(u.searchParams.has("url")||u.searchParams.has("segmentflag"))return error(400,"Unsupported parameter");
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
   const r=await fetch(base+p+query,{method:body?"POST":"GET",body:body?JSON.stringify(body):undefined,headers:{"accept":"application/json, application/xml, text/xml","content-type":"application/json","user-agent":"LiangYou-Danmu/1.0"},redirect:"error",signal:AbortSignal.timeout(12000)});
   if(!r.ok)return null;
   const ct=r.headers.get("content-type")||"";
   if(p.includes("/comment/")&&!ct.includes("json")){
    const t=await r.text();if(!/^\s*(?:<\?xml[^>]*>\s*)?<i[>\s]/i.test(t)||!/<d\s/i.test(t))return null;
    return {xml:t,ct:"application/xml; charset=utf-8"};
   }
   const j=await r.json();return j&&typeof j==="object"&&j.success!==false?{j}:null;
  }catch{return null;}
 }
 save(kind,s,orig,meta){
  if(!validId(orig))return null;
  const value=JSON.stringify(meta);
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
  const ids=[...new Set(hits.map(e=>e.episodeId).filter(validId))];return ids.length===1?{s,id:ids[0]}:null;
 }
 async fetch(req){
  let c;try{c=await config(this.env)}catch{return error(503,"Configuration unavailable");}
  if(!c)return error(503,"Not configured");
  const u=new URL(req.url),p=u.pathname;
  if(p==="/diagnostic"){
   const previous=await this.ctx.storage.get("initial-diagnostic-v2");
   if(previous)return json(previous);
   if(!this.diagnostic){
    this.diagnostic=(async()=>{
     const sources=await Promise.all([0,1].map(async s=>{
      const query="?"+new URLSearchParams({anime:"凡人修仙传",episode:"1"});
      let detail="unknown",a=null;
      try{
       const base=c.sources[s].replace(/\/+$/,"");
       const r=await fetch(base+"/api/v2/search/episodes"+query,{headers:{"accept":"application/json","user-agent":"LiangYou-Danmu/1.0"},redirect:"manual",signal:AbortSignal.timeout(12000)});
       detail="HTTP "+r.status;
       if(r.ok){try{const j=await r.json();detail+=" "+(Array.isArray(j?.animes)?"episodes":"unexpected JSON");if(j?.success!==false)a={j};}catch{detail+=" invalid JSON";}}
      }catch(e){detail=e?.name==="TimeoutError"||e?.name==="AbortError"?"timeout":"network error";}
      const groups=Array.isArray(a?.j?.animes)?a.j.animes:[];
      const match=groups.flatMap(g=>Array.isArray(g.episodes)?g.episodes:[]).find(e=>validId(e.episodeId));
      let comments=false;
      if(match){const d=await this.upstream(c,s,"/api/v2/comment/"+match.episodeId,"?format=json");comments=Array.isArray(d?.j?.comments)&&d.j.comments.length>0;}
      return {line:s+1,search:Boolean(a?.j),matched:Boolean(match),comments,detail};
     }));
     const result={sources,checkedAt:new Date().toISOString()};
     await this.ctx.storage.put("initial-diagnostic-v2",result);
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
  let a=await this.upstream(c,row.source,base+row.original,u.search);
  const good=x=>kind==="anime"?Boolean(x?.j?.bangumi):Boolean(x?.xml||Array.isArray(x?.j?.comments)&&x.j.comments.length||Array.isArray(x?.j)&&x.j.length);
  let chosen=row.source;
  if(!good(a)){
   const alt=await this.alternate(c,row,kind);
   if(alt){const b=await this.upstream(c,alt.s,base+alt.id,u.search);if(good(b)){a=b;chosen=alt.s;}}
  }
  if(!a)return error(502,"Upstream unavailable; no verified fallback");
  if(kind==="anime")return a.j?.bangumi?json(this.rewrite(a.j,chosen,row.meta)):error(404,"No verified work match");
  if(a.xml)return new Response(a.xml,{headers:{"content-type":a.ct,"cache-control":"no-store"}});
  return a.j?json(a.j):error(502,"No verified comments");
 }
}
