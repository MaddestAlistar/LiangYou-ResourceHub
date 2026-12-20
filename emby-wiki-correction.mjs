import {NATURES,STATES,CONTENTS,QUALITIES} from './emby-wiki-schema.mjs';
import {catalogCountFields,validateCatalogPatch} from './emby-wiki-overrides.mjs';
export const profileFields=[
 ['name','服务器名称','text',100],['nature','服务器性质','select',NATURES],['state','运营状态','select',[...STATES,'待核实']],
 ['summary','简介','textarea',1600],['contents','资源类型','multi',CONTENTS],['qualities','画质规格','multi',QUALITIES],
 ['extraContent','资源补充','text',100],['extraQuality','画质补充','text',100],
 ['registration','开号条件','textarea',500],['retention','保号规则','textarea',500],['network','线路与访问','textarea',300],['pricing','费用说明','textarea',200],
 ['website','官方网站','text',500],['channel','TG 频道','text',500],['group','TG 群组','text',500],['bot','TG 机器人','text',500],['evidence','统计凭证链接','text',500]
];
const countLabels=['电影（不含多版本）','剧集（不含多版本）','总集数（不含多版本）','电影（含多版本）','剧集（含多版本）','总集数（含多版本）','电影（口径未注明）','剧集（口径未注明）','总集数（口径未注明）','其他媒体'];
export const statFields=[...catalogCountFields.map((f,i)=>['stats.'+f,countLabels[i],'number']),['stats.date','统计日期','date'],['stats.note','统计说明','textarea',300]];
export const correctionFields=[...profileFields,...statFields];
export const labels=Object.fromEntries(correctionFields.map(([key,label])=>[key,label]));
export const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function correctionSnapshot(x){
 const out={};
 for(const [key,label,type,options] of profileFields){
  const v=x[key];out[key]=type==='multi'?options.filter(k=>Array.isArray(v)&&v.includes(k)):type==='select'?options.includes(v)?v:'':String(v??'');
 }
 for(const key of catalogCountFields)out['stats.'+key]=Number.isSafeInteger(x[key])?x[key]:null;
 out['stats.date']=x.statsDate||'';out['stats.note']=x.statsNote||'';return out;
}
export function validateChanges(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||!Object.keys(input).length||Object.keys(input).length>correctionFields.length)throw Error('请至少修改一项资料');
 const out={};
 for(const [key,value] of Object.entries(input)){
  if(!Object.hasOwn(labels,key))throw Error('不支持的纠错字段');
  if(key.startsWith('stats.')){
   const field=key.slice(6);out[key]=validateCatalogPatch({stats:{[field]:value}}).stats[field];
  }else out[key]=validateCatalogPatch({[key]:value})[key];
 }
 return out;
}
export function mergeCorrection(existing,changes,baseStats){
 const patch={...existing},statsChanges={};
 for(const [k,v] of Object.entries(validateChanges(changes))){if(k.startsWith('stats.'))statsChanges[k.slice(6)]=v;else patch[k]=v}
 if(Object.keys(statsChanges).length){
  if(!baseStats||typeof baseStats!=='object'||Array.isArray(baseStats))throw Error('请加载最新统计后审核');
  patch.stats={...baseStats,...existing.stats,...statsChanges};
 }
 return validateCatalogPatch(patch);
}
export function snapshotStats(snapshot){return Object.fromEntries(statFields.map(([key])=>[key.slice(6),snapshot[key]]))}
