import {el,api,archiveProfileFields} from './emby-wiki-ui.mjs?v=20261220.liminalpolicy1';
import {mergeWikiCatalog,fetchWikiSupplement,libraryView} from './emby-wiki-catalog.mjs?v=20261220.liminalpolicy1';
import {editorialSummary} from './emby-wiki-editorial.mjs?v=20261220.liminalpolicy1';
import {compareWikiNames} from './emby-wiki-sort.mjs?v=20261130.premium1';
import {applyCatalogOverrides,validateCatalogPatch,catalogCountFields,catalogKey} from './emby-wiki-overrides.mjs?v=20261130.cms1';
import {NATURES,STATES,CONTENTS,QUALITIES} from './emby-wiki-schema.mjs';
const $=id=>document.getElementById(id),host=$('wiki-catalog-list'),notice=$('wiki-catalog-message'),search=$('wiki-catalog-search'),filter=$('wiki-catalog-filter');
let records=[],page=1,busy=false;
const message=(s,error=false)=>{notice.textContent=s;notice.className=error?'wk-notice wk-error':'wk-hint'};
function headers(){const key=$('key').value;if(key.length<24)throw Error('请在页面上方输入管理员密钥');return {'Content-Type':'application/json','X-Admin-Key':key}}
async function load(){if(busy)return;busy=true;records=[];render();message('正在同步完整 Wiki 目录…');try{
 const [feed,supplement,overrides]=await Promise.all([api('/emby-wiki-feed'),fetchWikiSupplement(),api('/emby-wiki-catalog-admin',{headers:headers()})]);
 if(supplement.partial)throw Error('部分静态档案未加载，请刷新后再编辑');
 records=applyCatalogOverrides(mergeWikiCatalog(feed.items,supplement.items).map(x=>({...x,summary:editorialSummary(x)})),overrides.items,{includeHidden:true}).sort(compareWikiNames);
 message('已加载 '+records.length+' 份档案；保存后将在公开 Wiki 生效。');page=1;
 }catch(e){message(e.message,true)}finally{busy=false;render()}}
function button(label,click){const b=el('button',label,'wk-button wk-secondary');b.type='button';b.onclick=click;return b}
function render(){
 const q=search.value.trim().toLowerCase();
 const list=records.filter(x=>[x.name,x.catalogBaseName,...(x.aliases||[])].join(' ').toLowerCase().includes(q)&&(filter.value==='all'||filter.value==='hidden'&&x.catalogHidden||filter.value==='visible'&&!x.catalogHidden||filter.value==='missing'&&!x.catalogHidden&&!['website','channel','group','bot'].some(k=>x[k])||filter.value==='edited'&&Object.keys(x.catalogPatch).length));
 const pages=Math.max(1,Math.ceil(list.length/25));page=Math.min(page,pages);
 $('wiki-catalog-count').textContent='全部 '+records.length+' · 当前 '+list.length+' · 第 '+page+'/'+pages+' 页';
 host.replaceChildren();
 for(const x of list.slice((page-1)*25,page*25)){
  const view=libraryView(x),row=el('div',undefined,'wk-catalog-admin-row'),info=el('div');
  const name=el('strong',x.name);info.append(name,el('p',[x.nature||'未分类',x.state||'待核实',...(x.wikiHonorTags||[]),x.catalogHidden?'已下架':'',Object.keys(x.catalogPatch).length?'已手动修订':''].filter(Boolean).join(' · '),'wk-hint'));
  const number=(a,b,c)=>{const v=view[a]??view[b]??view[c];return v==null?'—':Number(v).toLocaleString('zh-CN')};
  info.append(el('p','电影 '+number('movies','moviesWithVersions','reportedMovies')+' · 剧集 '+number('series','seriesWithVersions','reportedSeries'),'wk-hint'));
  row.append(info,button('编辑资料',()=>edit(x)));host.append(row);
 }
 if(!list.length)host.append(el('p','暂无符合条件的档案','wk-hint'));
 const pager=el('div',undefined,'wk-admin-tools');const prev=button('上一页',()=>{page--;render()}),next=button('下一页',()=>{page++;render()});prev.disabled=page<=1;next.disabled=page>=pages;pager.append(prev,next);host.append(pager);
}
const dialog=el('dialog',undefined,'wk-dialog wk-admin-edit');$('wiki-catalog-admin').append(dialog);
const countLabels={movies:'电影（不含多版本）',series:'剧集（不含多版本）',episodes:'集数（不含多版本）',moviesWithVersions:'电影（含多版本）',seriesWithVersions:'剧集（含多版本）',episodesWithVersions:'集数（含多版本）',reportedMovies:'电影（口径未注明）',reportedSeries:'剧集（口径未注明）',reportedEpisodes:'集数（口径未注明）',others:'其他媒体'};
function edit(x){
 const view=libraryView(x),form=el('form'),fields=new Map(),original=new Map(),statsFields=new Map(),statsOriginal=new Map();
 const head=el('div',undefined,'wk-dialog-head');head.append(el('h2','编辑 · '+x.name),button('关闭',()=>{if(!busy)dialog.close()}));form.append(head,el('p','只保存实际修改的字段。未知资料可留空，0 表示确认没有。已手动修订的内容优先于后续资料补查。','wk-hint'));
 function field(parent,key,label,value,options={},isStats=false){
  const wrap=el('label',undefined,'wk-field');wrap.append(el('span',label));let node;
  if(options.toggle){node=el('input');node.type='checkbox';node.checked=(value||[]).includes(options.toggle);}
  else if(options.choices){node=el('select');for(const v of ['',...options.choices]){const o=el('option',v||'未填写');o.value=v;node.append(o)}}
  else if(options.multi){node=el('select');node.multiple=true;node.size=Math.min(4,options.multi.length);for(const v of options.multi){const o=el('option',v);o.value=v;o.selected=(value||[]).includes(v);node.append(o)}}
  else if(options.long){node=el('textarea');node.rows=4;node.maxLength=options.max||1600}
  else{node=el('input');node.type=options.type||'text';node.maxLength=options.max||500;if(node.type==='number'){node.min=0;node.max=100000000;node.step=1}}
  if(!options.multi&&!options.toggle)node.value=value??'';
  const read=()=>options.toggle?(node.checked?[options.toggle]:[]):options.multi?Array.from(node.selectedOptions,o=>o.value):node.type==='number'?(node.value===''?null:Number(node.value)):node.value;
  (isStats?statsFields:fields).set(key,read);(isStats?statsOriginal:original).set(key,JSON.stringify(read()));wrap.append(node);parent.append(wrap);
 }
 const group=(title)=>{const section=el('section',undefined,'wk-form-section');section.append(el('h2',title));form.append(section);return section};
 const basic=group('服务器档案');field(basic,'name','名称',x.name,{max:100});field(basic,'nature','性质',x.nature,{choices:NATURES});field(basic,'state','状态',x.state,{choices:[...STATES,'待核实']});field(basic,'wikiHonorTags','三幻神（金色荣誉标签）',x.wikiHonorTags,{toggle:'三幻神'});field(basic,'summary','百科简介',x.summary,{long:true,max:1600});field(basic,'contents','资源类型',x.contents,{multi:CONTENTS});field(basic,'qualities','画质规格',x.qualities,{multi:QUALITIES});field(basic,'extraContent','资源补充',x.extraContent,{max:100});field(basic,'extraQuality','画质补充',x.extraQuality,{max:100});
 const stats=group('媒体库统计');stats.append(el('p','原口径未注明的数量保留在第三组，切勿直接视为去重数量。','wk-hint'));const grid=el('div',undefined,'wk-cols');stats.append(grid);
 for(const f of catalogCountFields)field(grid,f,countLabels[f],view[f],{type:'number'},true);
 field(stats,'date','统计日期',view.statsDate,{type:'date'},true);field(stats,'note','统计说明',view.statsNote,{long:true,max:300},true);
 const links=group('公开入口和规则');for(const [f,label] of [['website','官网'],['channel','TG 频道'],['group','TG 群组'],['bot','TG 机器人'],['evidence','统计凭证链接']])field(links,f,label,x[f]);
 for(const [f,label,max] of [['registration','开号条件',500],['retention','保号规则',500],['network','线路与访问',300],['pricing','费用说明',200]])field(links,f,label,x[f],{long:true,max});
 if(x.archiveProfile){const ref=group('采集参考资料（只读）');ref.append(el('p','用于核对来源及录入正式统计；正式字段和手动修订仍可在上方修改。','wk-hint'));const dl=el('dl');for(const [k,v] of archiveProfileFields(x))dl.append(el('dt',k),el('dd',v));ref.append(dl);}
 const status=el('p','','wk-hint');status.setAttribute('role','status');const actions=el('div',undefined,'wk-admin-tools');const save=el('button','保存修改','wk-button');save.type='submit';
 const persist=async patch=>{if(busy)return;busy=true;save.disabled=true;status.textContent='正在保存…';try{
  const validated=validateCatalogPatch(patch);
  if(validated.name&&records.some(r=>r.catalogKey!==x.catalogKey&&catalogKey(r.name)===catalogKey(validated.name)))throw Error('存在同名档案，请使用独立名称');
  await api('/emby-wiki-catalog-admin',{method:'POST',headers:headers(),body:JSON.stringify({key:x.catalogKey,sourceId:String(x.id||''),version:x.catalogVersion,patch:validated})});
  dialog.close();busy=false;await load();message('已保存「'+x.name+'」的档案修订。');
 }catch(e){status.textContent=e.message;status.className='wk-notice wk-error'}finally{busy=false;save.disabled=false}};
 form.onsubmit=e=>{e.preventDefault();const patch={...x.catalogPatch};for(const [k,read] of fields){const v=read();if(JSON.stringify(v)!==original.get(k))patch[k]=v}
 if([...statsFields].some(([k,read])=>JSON.stringify(read())!==statsOriginal.get(k)))patch.stats=Object.fromEntries([...statsFields].map(([k,read])=>[k,read()]));
 persist(patch)};
 const hide=button(x.catalogHidden?'恢复展示':'下架档案',()=>{if(confirm(x.catalogHidden?'恢复此档案的前台展示？':'下架此档案？原始资料仍会保留。'))persist({...x.catalogPatch,hidden:!x.catalogHidden})});
 const reset=button('撤销全部手动修订',()=>{if(confirm('恢复自动整理的原始资料？此操作也会恢复前台展示。'))persist({})});actions.append(save,hide,reset);form.append(status,actions);dialog.replaceChildren(form);dialog.showModal();
}
dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
$('wiki-catalog-refresh').onclick=load;$('load').addEventListener('click',load);
search.oninput=()=>{page=1;render()};filter.onchange=()=>{page=1;render()};
