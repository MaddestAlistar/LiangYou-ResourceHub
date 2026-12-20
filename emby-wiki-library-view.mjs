// Display-only library statistics normalization. Catalog source data stays server-side.
const empty=value=>value==null||value===''||(Array.isArray(value)&&value.length===0);
const countFields=['movies','series','episodes','moviesWithVersions','seriesWithVersions','episodesWithVersions','others'];
const hasCounts=item=>countFields.some(k=>!empty(item[k]));
function twoMonthCutoff(now=new Date()){
 const d=new Date(now);const day=d.getUTCDate();
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-2);
 const end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
 d.setUTCDate(Math.min(day,end));return d.toISOString().slice(0,10);
}
function validDate(value){return /^\d{4}-\d{2}-\d{2}$/.test(value||'')&&Number.isFinite(Date.parse(value))}
function preferChahua(item,now=new Date()){
 const s=item.publicStats;
 return s?.sourceName==='茶话档案'&&validDate(s.date)&&validDate(item.statsDate)&&
 item.statsDate<twoMonthCutoff(now)&&s.date>item.statsDate&&
 ['movies','series','episodes'].some(k=>Number.isInteger(s[k])&&s[k]>=0);
}
export function libraryView(item,now=new Date()){
 if(item.catalogStats){const stats=item.catalogStats,view={...item,statsDate:stats.date||'',statsNote:stats.note||'',historicalStats:false,ownerStatsActive:false,movieSupplement:undefined};for(const field of [...countFields,'reportedMovies','reportedSeries','reportedEpisodes'])view[field]=stats[field]??null;return view;}
 // Owner-provided dual-column screenshots outrank older or undated statistics.
 const owner=item.ownerStats;
 if(owner&&validDate(owner.date)&&(!validDate(item.statsDate)||owner.date>=item.statsDate)){
  const view={...item,statsDate:owner.date,statsNote:owner.note||'',historicalStats:false,ownerStatsActive:true};
  for(const field of [...countFields,'reportedMovies','reportedSeries','reportedEpisodes'])view[field]=owner[field]??null;
  // After two months, allow a genuinely newer Chahua snapshot under the existing policy.
  if(!preferChahua(view,now))return view;
  item={...view,ownerStatsActive:false};
 }
 if(!item.publicStats||(hasCounts(item)&&!preferChahua(item,now)))return item;
 const s=item.publicStats;
 const fields=s.method==='includingVersions'?['moviesWithVersions','seriesWithVersions','episodesWithVersions']:s.method==='excludingVersions'?['movies','series','episodes']:['reportedMovies','reportedSeries','reportedEpisodes'];
 const view={...item,statsDate:s.date||'',statsNote:s.note||'',historicalStats:true};
 // Never mix older submitted counts or counting methods into a newer snapshot.
 for(const field of [...countFields,'reportedMovies','reportedSeries','reportedEpisodes'])view[field]=null;
 ['movies','series','episodes'].forEach((k,i)=>view[fields[i]]=s[k]??null);
 return view;
}
