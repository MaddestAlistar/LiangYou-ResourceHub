import {publicURL,chinaDate,NATURES,STATES,CONTENTS,QUALITIES} from './emby-wiki-schema.mjs';
export const catalogKey=name=>String(name||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
export const safeCorrectionAvatar=url=>typeof url==='string'&&/^https:\/\/raw\.githubusercontent\.com\/MaddestAlistar\/Icon-Review-Queue\/main\/emby-wiki\/covers\/correction-[a-f0-9-]{36}-[a-f0-9]{24}\.jpg$/i.test(url);
export const catalogCountFields=['movies','series','episodes','moviesWithVersions','seriesWithVersions','episodesWithVersions','reportedMovies','reportedSeries','reportedEpisodes','others'];
const limits={name:100,summary:1600,network:300,pricing:200,registration:500,retention:500,extraContent:100,extraQuality:100};
function str(v,max){if(typeof v!=='string'||v.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v))throw Error('字段内容无效或过长');return v.trim()}
export function validateCatalogPatch(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('修订内容无效');
 const out={};
 for(const [k,v] of Object.entries(input)){
  if(Object.hasOwn(limits,k)){out[k]=str(v,limits[k]);if(k==='name'&&!out[k])throw Error('服务器名称不能为空');}
  else if(k==='avatarOverrideUrl'){if(!safeCorrectionAvatar(v))throw Error('头像地址无效');out[k]=v;}
  else if(k==='nature'||k==='state'){if(!['',...(k==='nature'?NATURES:[...STATES,'待核实'])].includes(v))throw Error('分类或状态无效');out[k]=v;}
  else if(['website','channel','group','bot','evidence'].includes(k))out[k]=publicURL(v,k,['channel','group','bot'].includes(k));
  else if(k==='contents'||k==='qualities'||k==='wikiHonorTags'){
   const opts=k==='contents'?CONTENTS:k==='qualities'?QUALITIES:['三幻神'];
   if(!Array.isArray(v)||v.some(x=>!opts.includes(x)))throw Error('标签无效');out[k]=[...new Set(v)];
  }else if(k==='hidden'){if(typeof v!=='boolean')throw Error('下架状态无效');out.hidden=v;}
  else if(k==='stats'){
   if(!v||typeof v!=='object'||Array.isArray(v))throw Error('统计无效');
   const stats={};
   for(const f of catalogCountFields){const n=v[f];if(n==null||n===''){stats[f]=null;continue}if(typeof n!=='number'||!Number.isSafeInteger(n)||n<0||n>100000000)throw Error('统计须为0至100000000的整数');stats[f]=n;}
   for(const [a,b,c] of [['reportedMovies','movies','moviesWithVersions'],['reportedSeries','series','seriesWithVersions'],['reportedEpisodes','episodes','episodesWithVersions']])if(stats[a]!=null&&(stats[b]!=null||stats[c]!=null))throw Error('同一类别的未注明口径与明确口径不能同时填写');
   const date=str(v.date??'',10);if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date>chinaDate()||date<'2000-01-01'))throw Error('统计日期无效');
   stats.date=date;stats.note=str(v.note??'',300);out.stats=stats;
  }else throw Error('不支持的修订字段：'+k);
 }
 return out;
}
export function applyCatalogOverrides(items,records=[],{includeHidden=false}={}){
 const byKey=new Map(records.map(r=>[r.key,r]));
 const byId=new Map(records.filter(r=>r.sourceId).map(r=>[r.sourceId,r]));
 return items.flatMap(item=>{
  const key=catalogKey(item.name);
  const record=byKey.get(key)||byId.get(item.id);
  const patch=record?.patch||{};
  if(patch.hidden&&!includeHidden)return [];
  const {stats,hidden,...fields}=patch;
  return [{...item,...fields,...(stats?{catalogStats:stats}:{}),catalogKey:record?.key||key,catalogBaseName:item.name,catalogHidden:!!hidden,catalogVersion:record?.version||0,catalogPatch:patch}];
 });
}
