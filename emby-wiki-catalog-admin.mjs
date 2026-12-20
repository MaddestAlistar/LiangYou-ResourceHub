import {el,api,archiveProfileFields,safeCover} from './emby-wiki-ui.mjs?v=20261221.private1';
import {avatarSources,attachWikiAvatar} from './emby-wiki-icons.mjs?v=20261220.avatarEdit1';
import {libraryView} from './emby-wiki-library-view.mjs?v=20261221.private1';
import {validateCatalogPatch,catalogCountFields,catalogKey,safeCorrectionAvatar} from './emby-wiki-overrides.mjs?v=20261220.avatarEdit1';
import {NATURES,STATES,CONTENTS,QUALITIES} from './emby-wiki-schema.mjs';
const $=id=>document.getElementById(id),host=$('wiki-catalog-list'),notice=$('wiki-catalog-message'),search=$('wiki-catalog-search'),filter=$('wiki-catalog-filter');
import {labels,correctionSnapshot,snapshotStats,same,mergeCorrection} from './emby-wiki-correction.mjs';
let records=[],corrections=[],page=1,busy=false;
const message=(s,error=false)=>{notice.textContent=s;notice.className=error?'wk-notice wk-error':'wk-hint'};
function headers(){const key=$('key').value;if(key.length<24)throw Error('请在页面上方输入管理员密钥');return {'Content-Type':'application/json','X-Admin-Key':key}}
async function load(){if(busy)return;busy=true;records=[];corrections=[];render();renderCorrections();message('正在同步完整 Wiki 目录…');try{
 const response=await fetch('https://edojyfbjjicrvexnmqyt.supabase.co/functions/v1/wiki-catalog?mode=admin',{headers:headers(),signal:AbortSignal.timeout(30000),cache:'no-store'});
 let data;try{data=await response.json()}catch{throw Error('档案服务暂不可用')}
 if(!response.ok||!data.ok||!Array.isArray(data.items))throw Error(data.error||'档案加载失败');
 records=data.items;corrections=data.corrections||[];message('已加载 '+records.length+' 份档案；保存后将在公开 Wiki 生效。');page=1;
 }catch(e){message(e.message,true)}finally{busy=false;render();renderCorrections()}}
function button(label,click){const b=el('button',label,'wk-button wk-secondary');b.type='button';b.onclick=click;return b}
function renderCorrections(){
 const root=$('wiki-corrections-list');if(!root)return;root.replaceChildren();const pending=corrections.filter(r=>r.status==='pending');$('wiki-corrections-count').textContent='待审核 '+pending.length+' 条';
 const fmt=v=>Array.isArray(v)?v.join('、')||'未填写':v==null||v===''?'未填写':String(v);
 for(const r of pending){
  const x=records.find(x=>x.catalogKey===r.key&&String(x.id||'')===r.sourceId&&!x.catalogHidden),view=x&&libraryView(x),snap=view&&correctionSnapshot(view);
  const article=el('section',undefined,'wk-form-section');article.append(el('h3',x?.name||r.key),el('p',r.submittedAt||'','wk-hint'));
  article.append(el('p','投稿人：'+(r.nickname||'未登记')+' · 声明身份：'+(r.role||'未登记（旧投稿）'),'wk-hint'));
  if(r.submissionDate)article.append(el('p','投稿日期：'+r.submissionDate,'wk-hint'));
  const dl=el('dl');let conflict=!x;
  for(const [k,v] of Object.entries(r.changes||{})){const changed=!snap||!same(snap[k],r.before[k]);if(changed)conflict=true;dl.append(el('dt',labels[k]||k),el('dd',fmt(r.before[k])+' → '+fmt(v)+(changed?'（当前值：'+fmt(snap?.[k])+'，需重新核对）':'')))}
  if(r.avatarUrl){
   if(!safeCorrectionAvatar(r.avatarUrl)||(x?.avatarOverrideUrl||'')!==(r.avatarBefore||''))conflict=true;
   const images=el('div',undefined,'wk-cols');const old=el('div'),fresh=el('div');old.append(el('p','当前头像','wk-hint'));fresh.append(el('p','申请更换的头像','wk-hint'));
   const src=x?avatarSources(x,safeCover(x.coverUrl)?x.coverUrl:''):[];if(src.length){const img=el('img',undefined,'wk-upload-preview');img.width=112;img.height=112;old.append(img);attachWikiAvatar(img,src,{alt:'当前头像',onFail:()=>old.append(el('p','头像未加载','wk-hint'))})}else old.append(el('p','暂无头像','wk-hint'));
   if(safeCorrectionAvatar(r.avatarUrl)){const link=el('a');link.href=r.avatarUrl;link.target='_blank';link.rel='noopener noreferrer';const img=el('img',undefined,'wk-upload-preview');img.src=r.avatarUrl;img.alt='新头像';img.width=112;img.height=112;link.append(img);fresh.append(link)}images.append(old,fresh);article.append(images);
  }
  article.append(dl);if(r.reason)article.append(el('p','修改依据：'+r.reason,'wk-hint'));
  if(typeof r.evidenceImageUrl==='string'&&/^https:\/\/raw\.githubusercontent\.com\/MaddestAlistar\/Icon-Review-Queue\/main\/emby-wiki\/evidence\/correction-[a-f0-9-]{36}-[a-f0-9]{24}\.jpg$/i.test(r.evidenceImageUrl)){
   const link=el('a');link.href=r.evidenceImageUrl;link.target='_blank';link.rel='noopener noreferrer';const img=el('img',undefined,'wk-upload-preview');img.src=r.evidenceImageUrl;img.alt='用户提交的图片凭证';img.loading='lazy';link.append(img);article.append(el('p','图片凭证（点击查看原图）','wk-hint'),link);
  }
  const err=el('p',conflict?'原档案或相关字段已有变化，不能直接通过，请核对后在档案管理中手动修改。':'审核通过仅更新列出的字段。','wk-hint');article.append(err);
  const act=async action=>{if(busy||!confirm(action==='approveCorrection'?'确认通过这份纠错并更新原档案？':'确认拒绝这份纠错？'))return;
   busy=true;try{if(action==='approveCorrection'){if(conflict||!x)throw Error('请核对档案冲突');const proposed=Object.keys(r.changes||{}).length?mergeCorrection(x.catalogPatch||{},r.changes,snapshotStats(snap)):x.catalogPatch||{};if(proposed.name&&records.some(y=>y.catalogKey!==x.catalogKey&&catalogKey(y.name)===catalogKey(proposed.name)))throw Error('已有同名档案')}
    await api('/emby-wiki-catalog-admin',{method:'POST',headers:headers(),body:JSON.stringify({action,id:r.id,sourceId:r.sourceId,version:x?.catalogVersion||0,baseStats:snap?snapshotStats(snap):undefined})});
    busy=false;await load();
   }catch(e){err.textContent=e.message;err.className='wk-notice wk-error'}finally{busy=false}
  };
  const controls=el('div',undefined,'wk-admin-tools'),approve=button('通过并更新本服',()=>act('approveCorrection'));approve.disabled=conflict;controls.append(approve,button('拒绝',()=>act('rejectCorrection')));article.append(controls);root.append(article);
 }
 if(!pending.length)root.append(el('p','暂无待审核纠错','wk-hint'));
}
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


/* Read-only quality audit; never mutates records or calls APIs. */
const auditPanel=el('section',undefined,'wk-form-section');
auditPanel.append(el('h3','档案质量检查'),el('p','仅检查已加载的可见档案；疑似重复与缺项均需人工核实。','wk-hint'));
const auditOutput=el('div'),auditRun=button('检查重复与资料缺项',()=>{
 auditOutput.replaceChildren();
 if(busy||!records.length){auditOutput.append(el('p','请先成功加载档案。','wk-hint'));return}
 const active=records.filter(x=>!x.catalogHidden),groups=new Map();
 const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
 for(const x of active){for(const n of new Set([x.name,...(Array.isArray(x.aliases)?x.aliases:[])].map(norm).filter(Boolean))){if(!groups.has(n))groups.set(n,[]);groups.get(n).push(x)}}
 const duplicates=[...groups.values()].filter(g=>g.length>1),missing=active.map(x=>({x,fields:[!x.summary?'简介':'',!x.nature?'性质':'',!x.state||x.state==='待核实'?'运营状态':'',!['website','channel','group','bot'].some(k=>x[k])?'公开入口':''].filter(Boolean)})).filter(r=>r.fields.length);
 auditOutput.append(el('p','已检查 '+active.length+' 份可见档案 · 疑似重名/别名冲突 '+duplicates.length+' 组 · 资料待补 '+missing.length+' 份','wk-hint'));
 function entry(label,x){const row=el('div',undefined,'wk-catalog-admin-row');row.append(el('span',label),button('编辑资料',()=>{if(!busy)edit(x)}));return row}
 auditOutput.append(el('h3','疑似重复（最多显示 30 组）'));
 for(const g of duplicates.slice(0,30)){const group=el('div',undefined,'wk-form-section');for(const x of g)group.append(entry(x.name,x));auditOutput.append(group)}
 auditOutput.append(el('h3','资料待补（最多显示 50 份）'));
 for(const {x,fields} of missing.slice(0,50))auditOutput.append(entry(x.name+' · '+fields.join('、'),x));
 if(!duplicates.length&&!missing.length)auditOutput.append(el('p','本次规则未发现问题。','wk-hint'));
});
auditPanel.append(auditRun,auditOutput);host.before(auditPanel);
$('wiki-catalog-refresh').addEventListener('click',()=>auditOutput.replaceChildren());
$('load').addEventListener('click',()=>auditOutput.replaceChildren());
