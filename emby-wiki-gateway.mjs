// Public, limited projections from the private catalog gateway; never request the raw archive.
import {wikiRead} from './emby-wiki-read.mjs?v=ly50';
import {publicWikiText} from './emby-wiki-ui.mjs?v=ly46';
import {nameKey} from './emby-wiki-sort.mjs?v=20261220.meowsearch1';
const API='https://edojyfbjjicrvexnmqyt.supabase.co/functions/v1/wiki-catalog';
let snapshot=null,pending=null;const profiles=new Map(),searches=new Map();
async function request(mode,params={}){
 const url=new URL(API);url.searchParams.set('mode',mode);for(const [k,v] of Object.entries(params))url.searchParams.set(k,String(v));
 const useBody=mode==='page'&&url.href.length>6000;
 const first=mode==='page'&&!params.feature?globalThis.wikiFirstPage:null;
 if(first)delete globalThis.wikiFirstPage;
 const r=await wikiRead(useBody?API+'?mode=page':url,{signal:AbortSignal.timeout(25000),cache:'no-store',...(useBody?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)}:{})},first);
 let data;try{data=await r.json()}catch{}
 if(!r.ok||!data?.ok){const err=new Error(data?.error||'档案服务暂不可用，请稍后重试');err.status=r.status;throw err}
 return data;
}
export async function getDirectory({force=false}={}){
 if(!force&&snapshot&&Date.now()-snapshot.cachedAt<120000)return snapshot;
 if(pending)return pending;
 pending=request('directory').then(data=>{if(!Array.isArray(data.items))throw Error('档案格式无效');profiles.clear();inFlightProfiles.clear();searches.clear();return snapshot={...data,cachedAt:Date.now()}}).finally(()=>{pending=null});return pending;
}
// Persist a single public, unfiltered projection. Do not persist any user
// queries, private account data, full profiles or arbitrary server responses.
const landingKey='liangyou-emby:landing:1';
const counts=['movies','series','episodes','moviesWithVersions','seriesWithVersions','episodesWithVersions','reportedMovies','reportedSeries','reportedEpisodes'];
function projection(d){
 if(!d||d.page!==1||d.pageSize!==12||!Number.isSafeInteger(d.total)||d.total<1||d.total>120000||
    d.total!==d.overview?.all||!Array.isArray(d.items)||d.items.length!==Math.min(d.total,12)||d.partial)throw Error('invalid landing');
 const overview={};
 for(const k of ['all','operating','community','sponsored']){
  if(!Number.isSafeInteger(d.overview[k])||d.overview[k]<0||d.overview[k]>d.total)throw Error('invalid overview');
  overview[k]=d.overview[k];
 }
 const items=d.items.map(x=>{
  if(!x||!['catalogKey','name'].every(k=>typeof x[k]==='string'&&x[k].length&&x[k].length<=180))throw Error('invalid row');
  const item={name:x.name,catalogKey:x.catalogKey};
  for(const k of ['id','catalogBaseName','nature','state','signup','statsDate','updatedAt','coverUrl','avatarOverrideUrl']){
   if(typeof x[k]==='string'&&x[k].length<=1024)item[k]=x[k];
  }
  for(const k of counts)if(Number.isSafeInteger(x[k])&&x[k]>=0)item[k]=x[k];
  for(const k of ['aliases','wikiHonorTags','contents','qualities']){
   if(Array.isArray(x[k]))item[k]=x[k].filter(v=>typeof v==='string'&&v.length<=180).slice(0,25);
  }
  for(const k of ['ownerStatsActive','historicalStats'])if(x[k]===true)item[k]=true;
  if(Number.isSafeInteger(x.movieSupplement?.minimum))item.movieSupplement={minimum:x.movieSupplement.minimum};
  return item;
 });
 return {page:1,pageSize:12,total:d.total,items,overview,partial:false,hidden:[],cachedAt:d.cachedAt};
}
export function landingPage(){
 try{
  const raw=localStorage.getItem(landingKey);
  if(!raw)return null;
  if(raw.length>100000)throw Error('oversize');
  const d=JSON.parse(raw),age=Date.now()-d.cachedAt;
  if(!Number.isSafeInteger(d.cachedAt)||age<0||age>10*60000)throw Error('expired');
  return projection(d);
 }catch{try{localStorage.removeItem(landingKey)}catch{}return null}
}
function saveLanding(d){
 try{
  const json=JSON.stringify(projection(d));
  if(json.length<=100000)localStorage.setItem(landingKey,json);
 }catch{}
}
const pageCache=new Map(),pagePending=new Map();
export async function getPage({page=1,query='',nature='',state='',stats=false,sort='name',saved=null,access='',force=false}={}){
 const params={page,q:String(query).slice(0,100),nature,state,stats:stats?'1':'0',sort};
 if(access)params.access=access;
 if(saved!==null){params.saved='1';params.ids=JSON.stringify([...saved].slice(0,500).sort())}
 const key=JSON.stringify(params);
 if(force){pageCache.clear();profiles.clear();inFlightProfiles.clear();searches.clear()}
 const cached=pageCache.get(key);if(!force&&cached&&Date.now()-cached.cachedAt<45000)return cached;
 if(pagePending.has(key))return pagePending.get(key);
 const job=request('page',params).then(data=>{
  if(!Array.isArray(data.items)||data.items.length>12||!Number.isSafeInteger(data.total)||!Number.isSafeInteger(data.page)||data.pageSize!==12||!data.overview)throw Error('分页档案格式无效');
  if(pageCache.size>=48)pageCache.clear();
  const result={...data,cachedAt:Date.now()};pageCache.set(key,result);
  if(page===1&&!query&&!nature&&!state&&!stats&&!access&&saved===null&&sort==='name'&&!data.partial)saveLanding(result);
  return result;
 }).finally(()=>pagePending.delete(key));
 pagePending.set(key,job);return job;
}
const inFlightProfiles=new Map();
export function cachedProfile(key){
 const old=profiles.get(key);
 return old&&Date.now()-old.cachedAt<120000?old:null;
}
export async function getProfile(key,{force=false}={}){
 const old=cachedProfile(key);
 if(!force&&old)return old;
 if(!force&&inFlightProfiles.has(key))return inFlightProfiles.get(key);
 const job=request('profile',{key}).then(d=>{
  if(!d.item||d.item.catalogKey!==key)throw Error('档案编号不一致');
  const result={...d,cachedAt:Date.now()};
  if(inFlightProfiles.get(key)===job)profiles.set(key,result);
  return result;
 }).finally(()=>{if(inFlightProfiles.get(key)===job)inFlightProfiles.delete(key)});
 inFlightProfiles.set(key,job);
 return job;
}
export async function searchDirectory(q){
 const key=String(q||'').trim().slice(0,100);if(!key)return [];
 const old=searches.get(key);if(old&&Date.now()-old.at<120000)return old.keys;
 const d=await request('search',{q:key});if(!Array.isArray(d.keys))throw Error('搜索服务暂不可用');
 if(searches.size>=60)searches.clear();searches.set(key,{keys:d.keys,at:Date.now()});return d.keys;
}
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase();
const compact=value=>normalize(value).replace(/[\s._·—\-｜|/【】()（）’']/gu,'');
const countKeys={
 movies:['movies','moviesWithVersions','reportedMovies'],
 series:['series','seriesWithVersions','reportedSeries'],
 episodes:['episodes','episodesWithVersions','reportedEpisodes']
};
export function metric(x,kind) {
 const column=countKeys[kind].findIndex(key=>Number.isSafeInteger(x[key])&&x[key]>=0);
 if(column>=0)return {value:x[countKeys[kind][column]],method:['不含多版本','包含多版本','口径未注明'][column]};
 if(kind==='movies'&&Number.isSafeInteger(x.movieSupplement?.minimum))return {value:x.movieSupplement.minimum,method:'公布下限',minimum:true};
 return {value:null,method:''};
}
export function indexRecord(x,translate) {
 const names=[x.name,x.catalogBaseName,...(x.aliases||[])].filter(Boolean);
 const tags=[x.nature,x.state||'待核实',...(x.wikiHonorTags||[]),...(x.contents||[]),...(x.qualities||[])].filter(Boolean);
 const fields=[...names,...names.map(nameKey),...tags,...tags.map(translate),x.summary,x.network,x.pricing,
  x.operatorFamily,x.devicePolicy,x.clientPolicy,x.registration,x.retention,x.extraContent,x.extraQuality,x.archiveProfile?.registration,x.archiveProfile?.storage,x.archiveProfile?.nature,x.archiveProfile?.summary,...(x.archiveProfile?.tags||[])];
 const counts=Object.fromEntries(Object.keys(countKeys).map(k=>[k,metric(x,k)]));
 return {x,counts,names:[...new Set([...names,...names.map(nameKey)].map(compact).filter(Boolean))],text:fields.filter(Boolean).map(compact).join(' '),
  hasStats:Object.values(counts).some(m=>m.value!=null)};
}
export function exactNameMatches(records,query){const name=compact(query);return name?records.filter(record=>record.names.includes(name)):[];}
export function filterDirectory(records,{query='',nature,state,stats,honor,saved,sort='name'}={}) {
 const words=normalize(query).split(/\s+/).map(compact).filter(Boolean);
 const name=compact(query);
 const rank=record=>record.names.includes(name)?0:record.names.some(n=>n.startsWith(name))?1:record.names.some(n=>n.includes(name))?2:3;
 const rows=records.filter(({x,hasStats,text})=>
  (!nature||(x.nature||'unknown')===nature)&&(!state||(x.state||'待核实')===state)
  &&(!stats||hasStats)&&(!honor||x.wikiHonorTags?.includes('三幻神'))
  &&(!saved||saved.has(x.catalogKey))&&words.every(word=>text.includes(word)));
 // Stable ties preserve the curated family order. Missing data sorts after zero.
 if(sort==='movies'||sort==='series')rows.sort((a,b)=>(b.counts[sort].value??-1)-(a.counts[sort].value??-1));
 else if(sort==='updatedAt'||sort==='statsDate')rows.sort((a,b)=>String(b.x[sort]||'').localeCompare(String(a.x[sort]||'')));
 else if(name)rows.sort((a,b)=>rank(a)-rank(b));
 return rows;
}

// Identical links and identifiers for search results, local stars and shared profiles.
export function wikiEntry(x){
 const url=new URL('./emby-wiki.html',import.meta.url);
 url.searchParams.set('emby',x.catalogKey);
 return {
  id:'emby:'+(x.id||x.catalogKey),category:'emby',source:'emby',title:x.name,
  url:url.href,term:x.name,desc:String(publicWikiText(x.summary||'')).slice(0,650),
  tags:[x.nature,x.state,...(x.wikiHonorTags||[]),...(x.contents||[]),...(x.qualities||[])].filter(Boolean),
  updated:x.updatedAt||x.statsDate||'',names:x.aliases||[],
  metric:[x.state,x.registration].filter(Boolean).join(' · ').slice(0,160)
 };
}

export async function getFeature(feature,params={}){
 const value=await request('page',{...params,feature});
 if(value.feature!==feature)throw Error('请刷新页面后重试');
 return value;
}
