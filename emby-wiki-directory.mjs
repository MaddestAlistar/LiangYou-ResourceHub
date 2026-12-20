// The directory and site-wide search must agree on exclusions, edits and statistics.
import {api,publicWikiText} from './emby-wiki-ui.mjs?v=20261220.liminalpolicy1';
import {applyCatalogOverrides} from './emby-wiki-overrides.mjs?v=20261220.avatarEdit1';
import {editorialSummary} from './emby-wiki-editorial.mjs?v=20261220.echofamily1';
import {mergeWikiCatalog,fetchWikiSupplement,libraryView} from './emby-wiki-catalog.mjs?v=20261220.echofamily1';
import {compareWikiNames,nameKey} from './emby-wiki-sort.mjs?v=20261220.meowsearch1';

const sources=new Map();
let request, snapshot;
const listeners=new Set();
async function readFeed(path) {
 const data=await api(path,{},7000);
 if(!Array.isArray(data.items))throw Error('Invalid Wiki feed');
 return data;
}
function assemble(partial) {
 const feed=sources.get('feed'), supplement=sources.get('supplement');
 if(!feed&&!supplement)throw Error('Wiki unavailable');
 const merged=mergeWikiCatalog(feed?.items,supplement?.items);
 const records=applyCatalogOverrides(merged.map(x=>({...x,summary:editorialSummary(x)})),sources.get('edits')?.items);
 const items=records.map(x=>libraryView(x)).sort(compareWikiNames);
 return {items,partial:partial||!!supplement?.partial,updatedAt:feed?.updatedAt||'',at:Date.now()};
}
async function refresh() {
 // Wait for editorial visibility decisions before publishing any new snapshot.
 // A failed retry must not erase data obtained from another healthy source.
 const settled=new Set(),failed=new Set();
 let preview;
 await Promise.all([
  ['edits',readFeed('/emby-wiki-catalog-feed')],
  ['supplement',fetchWikiSupplement()],
  ['feed',readFeed('/emby-wiki-feed')]
 ].map(async ([key,pending])=>{
  try{sources.set(key,await pending)}catch{failed.add(key)}
  settled.add(key);
  if(settled.size===2&&!settled.has('feed')&&sources.has('supplement')&&!snapshot&&listeners.size){
   preview=assemble(true);
   for(const fn of listeners)fn(preview);
  }
 }));
 if(!sources.has('supplement')&&failed.has('feed'))throw Error('Wiki unavailable');
 snapshot=preview&&failed.has('feed')?preview:assemble(failed.size>0);
 return snapshot;
}
export async function getDirectory({force=false,onPreview}={}){
 if(!force&&!request&&snapshot&&!snapshot.partial&&Date.now()-snapshot.at<300000)return snapshot;
 if(onPreview)listeners.add(onPreview);
 try{
  request??=refresh().finally(()=>{request=null});
  return await request;
 }finally{listeners.delete(onPreview)}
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
