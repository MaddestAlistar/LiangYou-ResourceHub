import {getPage,getProfile,cachedProfile,indexRecord,wikiEntry} from './emby-wiki-gateway.mjs?v=20261221.home1';
import {preferredLanguage,setPreferredLanguage} from './emby-wiki-lang.mjs?v=20261112.square1';
import {catalogKey} from './emby-wiki-overrides.mjs?v=20261130.cms1';
import {avatarSources,attachWikiAvatar} from './emby-wiki-icons.mjs?v=20261220.avatarEdit1';
import {NATURES,STATES} from './emby-wiki-schema.mjs';
import {el,details,safeCover,archiveProfileFields,publicWikiText} from './emby-wiki-ui.mjs?v=20261221.private1';

import {mountComments,fetchRatingDirectory} from './emby-wiki-comments.mjs?v=20261221.archive1';

const $=id=>document.getElementById(id),root=$('emby-wiki');
if(root){
 const list=$('wiki-list'),search=$('wiki-search'),nature=$('wiki-nature'),state=$('wiki-state'),sort=$('wiki-sort');
 const dialog=$('wiki-detail'),body=$('wiki-detail-content'),pageSelect=$('wiki-page');
 const saved=$('wiki-saved'),stats=$('wiki-stats'),reset=$('wiki-reset');
 const pageSize=12, picks=new Set(),numberFormat=new Intl.NumberFormat('zh-CN');
 const overview=$('wiki-overview'),view=$('wiki-view'),refresh=$('wiki-refresh');
 let listMode=matchMedia('(max-width:600px)').matches;
 try{const stored=localStorage.getItem('liangyou-wiki-view');if(stored)listMode=stored==='list'}catch{}
 function ratingParts(r){
  if(!r)return [];
  const parts=[];
  if(r.verified!==false)parts.push([tr('已验证','Verified'),r]);
  if(r.history)parts.push([tr('历史','History'),r.history]);
  return parts;
 }
 const ratingMap=new Map();let ratingsReady=false,ratingsLoading=false,detailTab='profile';
 let detailSeq=0,searchTimer,loadSeq=0;
 let pageInfo={total:0,overview:{all:0,operating:0,community:0,sponsored:0},hidden:[]};
 const known=new Map();
 let rows=[],matches=[],favorites=new Set(),page=1,active=null,loading=false,loaded=false,partial=false,failed=false;
 let requested=new URL(location.href).searchParams.get('emby'),notice='';
 let language=preferredLanguage();
 const langButtons=document.querySelectorAll('[data-wiki-lang]');
 const tr=(zh,en)=>language==='en'?en:zh;
 // Translate only known interface labels and server category values.
 // Never perform partial word replacement on contributor-written content.
 const labels={
  '公益服':'Community','公费服':'Sponsored','机场服':'Provider',
  '正常运营':'Operating','维护中':'Maintenance','待核实':'Unverified','暂时停服':'Offline','已停服':'Closed',
  '电影':'Movies','电视剧':'TV shows','动漫':'Anime','综艺':'Variety','纪录片':'Documentaries',
  '短剧':'Short dramas','体育':'Sports','音乐':'Music','原盘 / REMUX':'Blu-ray / REMUX','杜比视界':'Dolby Vision',
  '腐竹本人':'Server owner','管理员':'Administrator','普通用户':'Regular user','资料整理者':'Contributor',
  '媒体类型':'Media type','不含多版本':'Excluding versions','包含多版本':'Including versions',
  '电影（部）':'Movies (titles)','剧集（部）':'TV series (titles)','集数（集）':'Episodes',
  '未提供':'Not provided','统计日期':'Statistics date','统计口径':'Counting method',
  '资源内容':'Media categories','画质与规格':'Video quality & formats','开号条件':'Account access',
  '保号规则':'Account retention rules','费用说明':'Pricing','线路与访问':'Network & access','设备上限':'Device limit','客户端限制':'Client restrictions',
  '简介':'Overview','投稿人':'Submitted by','投稿日期':'Submission date',
  '官方网站':'Official website','频道':'Channel','群组':'Group','机器人':'Bot',
  '统计凭证':'Statistics evidence','统计凭证截图':'Statistics screenshot',
  '统计凭证截图，点击查看原图':'Statistics screenshot — open original',
  '档案记录性质':'Reported category','注册状态（参考）':'Registration status (reference)','存储架构':'Storage','同时播放（路）':'Concurrent streams','资源特色':'Media features','补充介绍':'Additional overview','参考电影（部）':'Reference movie count','参考总集数（集）':'Reference episode count','历史剧集（部）':'Historical series count','资料核实日期':'Archive verification date','参考说明':'Reference notes','开放注册':'Open registration','关闭注册':'Closed registration','限时开放':'Limited registration','邀请制':'Invitation only','半公益服':'Semi-community','私服':'Private'
 };
 const t=value=>language==='en'&&Object.hasOwn(labels,value)?labels[value]:value;
 function localizeText(value){
  if(language!=='en')return value;
  if(Object.prototype.hasOwnProperty.call(labels,value))return labels[value];
  const other=/^其他媒体 ([\d,]+) 项$/u.exec(value);
  if(other)return 'Other media: '+other[1]+' items';
  if(value.includes('、')){
   const parts=value.split('、');
   if(parts.every(part=>Object.prototype.hasOwnProperty.call(labels,part)))return parts.map(t).join(', ');
  }
  return value;
 }
 function localizeDisplay(node){
  if(language!=='en')return node;
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
  let n;
  while((n=walker.nextNode())){
   const original=n.nodeValue,trimmed=original.trim();
   if(trimmed)n.nodeValue=original.replace(trimmed,localizeText(trimmed));
  }
  for(const element of node.querySelectorAll('[alt],[aria-label]')){
   for(const attr of ['alt','aria-label']){
    const value=element.getAttribute(attr);
    if(value)element.setAttribute(attr,localizeText(value));
   }
  }
  return node;
 }
 Object.assign(labels,{
  '三幻神':'Big Three','未分类':'Unclassified','录入日期':'Recorded on','统计（口径未注明）':'Method unspecified',
  '口径未注明':'Method unspecified','公布下限':'Reported minimum','电影（公布下限）':'Movies (reported minimum)',
  '集数':'Episodes','剧集':'Series','分类':'Category','运营状态':'Status','统计时间':'Date',
  '官方网站 ↗':'Website ↗','频道 ↗':'Channel ↗','群组 ↗':'Group ↗','机器人 ↗':'Bot ↗','统计凭证 ↗':'Evidence ↗'
 });
 const pressed=b=>b.getAttribute('aria-pressed')==='true';
 const setPressed=(b,value)=>b.setAttribute('aria-pressed',String(value));
 const action=(label,fn,cls='wk-quiet')=>{
  const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;
 };
 function options(control,label,pairs){
  const value=control.value;
  control.setAttribute('aria-label',label);
  control.replaceChildren(...pairs.map(([key,text])=>new Option(text,key)));
  if(pairs.some(([key])=>key===value))control.value=value;
 }
 function syncStatic(){
  document.documentElement.lang=tr('zh-CN','en');
  document.title=tr('Emby Wiki · 服务器档案','Emby Wiki · Server Directory');
  $('wiki-brand').textContent=tr('良友科技','LiangYou Tech');
  for(const b of langButtons)setPressed(b,b.dataset.wikiLang===language);
  $('wiki-title').replaceChildren('Emby Wiki ',el('span',tr('服务器档案','Server directory')));
  root.querySelector('.wk-head a').textContent=tr('＋ 自助投稿','＋ Submit');
  search.placeholder=tr('搜索服务器名称、别名、线路','Search name, alias or network');
  $('wiki-filter-toggle').textContent=tr('筛选与排序','Filters & sort');$('wiki-directory-title').textContent=tr('服务器目录','Server directory');$('wiki-tagline').textContent=tr('服务器档案 · 社区评价 · 数据对比','Server profiles · Community reviews · Compare');
  search.setAttribute('aria-label',tr('搜索 Emby 服务器','Search Emby servers'));
  options(nature,tr('服务器性质','Category'),[['',tr('全部分类','Category')],...NATURES.map(n=>[n,t(n)]),['unknown',t('未分类')]]);
  options(state,t('运营状态'),[['',tr('全部状态','Status')],...[...STATES,'待核实'].map(s=>[s,t(s)])]);
  options(sort,tr('档案排序','Sort by'),[['name',tr('名称 A–Z','Name A–Z')],['movies',tr('电影最多','Most movies')],
   ['series',tr('剧集最多','Most series')],['rating',tr('综合评分','Highest rating')],['reviewCount',tr('评价最多','Most reviewed')],['statsDate',tr('最新统计','Latest stats')],['updatedAt',tr('最近更新','Updated')]]);
  sort.title=tr('名称按 A–Z 及拼音排列，同系列相邻，数字在后','A–Z and pinyin, grouped by family, numbers last');
  stats.textContent=tr('已统计','With stats');reset.textContent=tr('重置','Reset');
  saved.title=tr('查看当前浏览器收藏的服务器','View servers saved in this browser');
  overview?.setAttribute('aria-label',tr('档案总览','Directory overview'));
  if(refresh)refresh.textContent=tr('刷新资料','Refresh');syncView();
  $('wiki-retry').textContent=tr('重新加载','Retry');
  $('wiki-pages').setAttribute('aria-label',tr('档案翻页','Pages'));
  pageSelect.setAttribute('aria-label',tr('跳转到指定页','Go to page'));
  $('wiki-prev').textContent=tr('上一页','Previous');$('wiki-more').textContent=tr('下一页','Next');
  $('wiki-back').textContent=tr('↑ 返回筛选','↑ Back to filters');
  $('wiki-clear').textContent=tr('清空','Clear');
  $('wiki-detail-close').textContent=tr('关闭 ×','Close ×');
  $('wiki-detail-close').setAttribute('aria-label',tr('关闭档案','Close dialog'));
  $('wiki-note').textContent=tr('运营状态与片库数量为档案记录，非实时监测。统计日期和多版本口径可能不同，请以官方公告为准。',
   'These records are not live. Dates and counting methods vary. Check official announcements for current rules.');
  if(!loaded&&!failed){
   $('wiki-count').textContent=tr('正在读取档案…','Loading profiles…');
   list.replaceChildren(...Array.from({length:6},()=>{const tile=el('div',undefined,'wk-directory-skeleton');tile.setAttribute('aria-hidden','true');tile.append(el('span'),el('span'),el('span'));return tile}));
  }
 }
 function feedback(){
  const msg=$('wiki-message'),retry=$('wiki-retry');
  const text=notice||(loading&&loaded?tr('正在同步最新资料…','Refreshing profiles…'):
   !loading&&(partial||failed)?tr('部分资料暂未同步，当前显示可用档案。','Some sources are unavailable. Showing available records.'):'');
  msg.textContent=failed&&!loaded?'':text;
  retry.hidden=loading||!(failed||partial);
  msg.parentElement.hidden=!msg.textContent&&retry.hidden;
 }
 const keyOf=r=>r.x.catalogKey;
 const find=key=>known.get(key);
 // Share the existing favorites format without loading any hub UI or search modules.
 const savedKey='liangyou-discover-v1';
 let memory=null;
 function readSaved(){
  if(memory)return memory;
  try{
   const data=JSON.parse(localStorage.getItem(savedKey)||'{"version":1,"favorites":[]}');
   if(data?.version===1&&Array.isArray(data.favorites))return data;
  }catch{}
  // Preserve unrecognised backups and allow in-memory use in restricted browsers.
  return memory={version:1,favorites:[]};
 }
 function toggleSaved(x){
  const data=readSaved(),entry=wikiEntry(x);
  const index=data.favorites.findIndex(item=>item?.id===entry.id);
  if(index>=0)data.favorites.splice(index,1);
  else if(data.favorites.length<500)data.favorites.unshift(entry);
  else return 'full';
  if(!memory)try{localStorage.setItem(savedKey,JSON.stringify(data))}catch{memory=data}
  refreshSaved();
  return memory?'memory':'ok';
 }
 function syncSaved(){
  const items=readSaved().favorites.filter(x=>x?.category==='emby');
  favorites=new Set(items.map(x=>{try{const k=new URL(x.url,location.href).searchParams.get('emby');if(k)return k}catch{}const id=String(x.id||'').replace(/^emby:/,'');return [...known.values()].find(r=>r.x.id===id)?.x.catalogKey||id}).filter(Boolean));
  saved.textContent=tr('收藏 ','Saved ')+favorites.size;
 }
 const value=m=>m.value===null?'—':numberFormat.format(m.value)+(m.minimum?'+':'');
 function method(r){
  const types=[...new Set([r.counts.movies,r.counts.series].map(m=>m.method).filter(Boolean))];
  return types.length>1?tr('多种口径','Mixed methods'):t(types[0]||'');
 }
 function dateLabel(x){
  if(!x.statsDate)return '';
  return (x.ownerStatsActive?tr('录入 ','Recorded '):x.historicalStats?tr('历史 ','Historical '):tr('统计 ','Stats '))+x.statsDate;
 }
 function cover(x){
  const box=el('span',undefined,'wk-directory-cover'),initials=el('span',Array.from(x.name.trim()).slice(0,2).join(''),'wk-directory-initials');
  box.setAttribute('aria-hidden','true');box.append(initials);
  const sources=avatarSources(x,safeCover(x.coverUrl)?x.coverUrl:'');
  if(sources.length){
   const image=el('img',undefined,'wk-directory-image');box.append(image);
   attachWikiAvatar(image,sources,{onLoad:()=>{initials.hidden=true},onFail:()=>{initials.hidden=false}});
  }
  return box;
 }
 function saveButton(r){
  const b=action('',()=>{
   const result=toggleSaved(r.x);
   if(result!=='ok'){
    const message=result==='full'?tr('收藏已满，请先取消部分收藏。','Remove a saved item to free up space.'):
     tr('浏览器未允许存储，本次收藏仅在当前页面有效。','Storage unavailable. Saved for this page only.');
    if(dialog.open)$('wiki-share-status').textContent=message;
    else {notice=message;feedback()}
   }
  },'wk-star');
  b.dataset.save=keyOf(r);
  b.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/></svg>';
  return b;
 }
 function pickButton(r){
  const b=action('',()=>{
   const key=keyOf(r);
   if(picks.has(key))picks.delete(key);
   else if(picks.size<3)picks.add(key);
   syncActions();
  },'wk-pick');
  b.dataset.pick=keyOf(r);return b;
 }
 function syncActions(){
  for(const b of root.querySelectorAll('[data-save]')){
   const yes=favorites.has(b.dataset.save);
   setPressed(b,yes);
   b.title=(yes?tr('取消收藏 ','Remove from saved: '):tr('收藏 ','Save '))+(find(b.dataset.save)?.x.name||'');
   b.setAttribute('aria-label',b.title);
  }
  for(const b of root.querySelectorAll('[data-pick]')){
   const yes=picks.has(b.dataset.pick);
   setPressed(b,yes);b.disabled=!yes&&picks.size>=3;
   b.textContent=yes?tr('✓ 已选','✓ Added'):tr('＋ 对比','＋ Compare');
   b.title=b.disabled?tr('最多选择 3 台','Choose up to 3'):(yes?tr('取消对比 ','Remove '):tr('加入对比 ','Compare '))+(find(b.dataset.pick)?.x.name||'');
   b.setAttribute('aria-label',b.title);
  }
  const tray=$('wiki-tray'),compare=$('wiki-compare');
  tray.hidden=picks.size===0;
  compare.disabled=picks.size<2;
  compare.textContent=picks.size===1?tr('再选 1 台','Pick one more'):tr('对比 ','Compare ')+picks.size+tr(' 台','');
  $('wiki-picked').replaceChildren(...[...picks].map(key=>{
   const name=find(key)?.x.name||key;
   const b=action(name+' ×',()=>{picks.delete(key);syncActions()},'wk-remove');
   b.setAttribute('aria-label',tr('移除 ','Remove ')+name);return b;
  }));
 }
 function card(r){
  const {x,counts}=r,box=el('article',undefined,'wk-card wk-directory-card');
  const header=el('div',undefined,'wk-directory-header'),title=el('h3');
  const link=action(x.name,()=>open(r),'wk-directory-action');
  link.setAttribute('aria-label',tr('查看 '+x.name+' 的完整档案','View full profile for '+x.name));
  link.setAttribute('aria-haspopup','dialog');
  // Prefer natural break points to splitting an edition name mid-word.
  if(/[.·｜]/u.test(x.name)){
   link.replaceChildren();
   for(const part of x.name.split(/([.·｜])/u)){
    link.append(part);
    if(/^[.·｜]$/u.test(part))link.append(el('wbr'));
   }
  }
  title.append(link);header.append(cover(x),title,saveButton(r));
  const badges=el('div',undefined,'wk-directory-badges');
  const status=el('span',t(x.state||'待核实'),'wk-directory-status');
  if(x.state==='正常运营')status.classList.add('is-active');
  if(['维护中','暂时停服'].includes(x.state))status.classList.add('is-paused');
  if(x.state==='已停服')status.classList.add('is-closed');
  badges.append(el('span',t(x.nature||'未分类'),'wk-directory-nature'),status);
  for(const tag of x.wikiHonorTags||[])badges.append(el('span',t(tag),'wk-honor-tag'));
  const numbers=el('div',undefined,'wk-directory-counts');
  if([counts.movies,counts.series].some(m=>value(m).length>=7))numbers.classList.add('wk-big-counts');
  if(counts.movies.value===null&&counts.series.value===null){
   numbers.classList.add('wk-no-counts');
   numbers.append(el('span',tr('电影、剧集数量暂无统计','No movie or series figures')));
  }else for(const [label,m] of [['电影',counts.movies],['剧集',counts.series]]){
   const cell=el('div',undefined,'wk-directory-count');
   cell.append(el('span',t(label)),el('strong',value(m)));numbers.append(cell);
  }
  const rating=ratingMap.get(keyOf(r)),score=el('div',undefined,'wk-directory-count wk-directory-rating');
  for(const [label,value] of ratingParts(rating))score.append(el('span',label),el('strong','★ '+value.score.toFixed(1)));
  if(!rating)score.append(el('span',tr('评分','Rating')),el('strong','—'));
  score.title=rating?ratingParts(rating).map(([label,v])=>label+' '+v.score.toFixed(1)+' ('+v.count+')').join(' · '):tr(ratingsReady?'暂无评分':'评分暂未加载',ratingsReady?'Not rated':'Rating unavailable');numbers.append(score);
  const meta=el('div',undefined,'wk-directory-method');
  if(dateLabel(x))meta.append(el('span',dateLabel(x)));
  if(method(r))meta.append(el('span',method(r)));
  const footer=el('div',undefined,'wk-directory-footer');
  const detail=action(tr('详情 →','Details →'),()=>open(r),'wk-directory-link');
  detail.setAttribute('aria-haspopup','dialog');
  footer.append(detail,pickButton(r));
  box.append(header,badges,numbers,meta,footer);return box;
 }
 function syncView(){
  if(!view)return;setPressed(view,listMode);list.classList.toggle('wk-list-view',listMode);
  view.textContent=listMode?tr('卡片视图','Cards'):tr('列表视图','List');
  view.title=tr('切换档案显示布局','Switch directory layout');
 }
 if(view)view.onclick=()=>{listMode=!listMode;syncView();try{localStorage.setItem('liangyou-wiki-view',listMode?'list':'cards')}catch{}};
 if(refresh)refresh.onclick=()=>load(true);
 function renderOverview(){
  if(!overview)return;overview.hidden=!loaded;if(!loaded)return;
  const data=[
   [tr('收录档案','All profiles'),pageInfo.overview.all,()=>{clearFilters();changed()},!search.value&&!nature.value&&!state.value&&![stats,saved].some(pressed)],
   [tr('正常运营','Operating'),pageInfo.overview.operating,()=>{clearFilters();state.value='正常运营';changed()},state.value==='正常运营'],
   [tr('公益服','Community'),pageInfo.overview.community,()=>{clearFilters();nature.value='公益服';changed()},nature.value==='公益服'],
   [t('公费服'),pageInfo.overview.sponsored,()=>{clearFilters();nature.value='公费服';changed()},nature.value==='公费服']
  ];
  overview.replaceChildren(...data.map(([label,count,fn,selected])=>{
   const b=action('',fn,'wk-overview-tile');b.append(el('span',label),el('strong',numberFormat.format(count)));
   setPressed(b,selected);return b;
  }));
  const quick=$('wiki-quick-categories'),quickScroll=quick.scrollLeft;const choices=[['',tr('全部','All')],...['公费服','付费服','公益服','半公益服','机场服','私服'].filter(k=>NATURES.includes(k)).map(k=>[k,t(k)])];quick.replaceChildren(...choices.map(([k,label])=>{const b=action(label,()=>{nature.value=k;changed()},'wk-category-chip');setPressed(b,nature.value===k);return b}));quick.scrollLeft=quickScroll;
 }
 function showPage(){
  const total=pageInfo.total,pages=Math.max(1,Math.ceil(total/pageSize));
  page=Math.max(1,Math.min(page,pages));
  $('wiki-count').textContent=tr('收录 '+pageInfo.overview.all+' 台 · 匹配 '+total+' 台',pageInfo.overview.all+' servers · '+total+' matches');
  $('wiki-back').hidden=total<=4;
  $('wiki-pages').hidden=pages<=1;
  $('wiki-prev').disabled=page===1;$('wiki-more').disabled=page>=pages;
  pageSelect.replaceChildren(...Array.from({length:pages},(_,i)=>{
   const label=(i+1)+' / '+pages;
   const o=new Option(label,String(i+1));
   return o;
  }));
  pageSelect.value=String(page);
  if(matches.length)list.replaceChildren(...matches.map(card));
  else{
   const empty=el('div',undefined,'wk-empty');
   const noneSaved=pressed(saved)&&!favorites.size;
   empty.append(el('h3',noneSaved?tr('还没有收藏','No saved profiles'):tr('没有匹配的档案','No matches')),
    el('p',noneSaved?tr('点卡片上的书签，即可在这里找到。','Select a bookmark to save a profile here.'):
     tr('试试更短的名称，或减少筛选条件。','Try a shorter name or remove a filter.')),
    action(tr('查看全部','Show all'),clearAll,'wk-button wk-secondary'));
   list.replaceChildren(empty);
  }
  const hidden=pageInfo.hidden||[];
  if(hidden.length){
   const hint=el('div',undefined,'wk-empty');
   hint.append(el('p',tr('找到同名档案，但被当前筛选条件隐藏：','Exact profile hidden by current filters: ')+hidden.join('、')),
    action(tr('清除筛选并继续搜索','Clear filters and keep search'),()=>{const query=search.value;clearFilters();search.value=query;changed()},'wk-button wk-secondary'));
   list.prepend(hint);
  }
  syncActions();
 }
 function render(){
  reset.hidden=!search.value&&!nature.value&&!state.value&&sort.value==='name'&&![stats,saved].some(pressed);
  syncSaved();feedback();renderOverview();
  if(!loaded)return;
  showPage();
 }
 function changed(){
  notice='';clearTimeout(searchTimer);++loadSeq;loading=false;
  searchTimer=setTimeout(()=>load(false,1),250);
  reset.hidden=!search.value&&!nature.value&&!state.value&&sort.value==='name'&&![stats,saved].some(pressed);
 }
 function clearFilters(){
  search.value=nature.value=state.value='';sort.value='name';
  for(const b of [saved,stats])setPressed(b,false);
 }
 function clearAll(){clearFilters();changed();search.focus({preventScroll:true})}
 search.oninput=e=>{if(!e.isComposing)changed()};
 search.addEventListener('compositionend',changed);
 nature.onchange=state.onchange=sort.onchange=changed;
 const filterToggle=$('wiki-filter-toggle'),advanced=$('wiki-advanced-filters');filterToggle.onclick=()=>{advanced.hidden=!advanced.hidden;setPressed(filterToggle,!advanced.hidden);filterToggle.setAttribute('aria-expanded',String(!advanced.hidden))};
 for(const b of [saved,stats])b.onclick=()=>{setPressed(b,!pressed(b));changed()};
 reset.onclick=clearAll;
 async function turn(next){
  clearTimeout(searchTimer);
  if(await load(false,next)){
   const first=list.querySelector('.wk-directory-action');
   first?.focus({preventScroll:true});
   list.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 $('wiki-back').onclick=()=>{root.scrollIntoView({block:'start',behavior:'instant'});search.focus({preventScroll:true})};
 $('wiki-prev').onclick=()=>turn(page-1);
 $('wiki-more').onclick=()=>turn(page+1);
 pageSelect.onchange=()=>turn(Number(pageSelect.value));
 $('wiki-clear').onclick=()=>{picks.clear();syncActions()};
 function refreshSaved(){
  if(!loaded)return;
  const old=favorites;syncSaved();
  if(pressed(saved)&&(old.size!==favorites.size||[...old].some(k=>!favorites.has(k))))changed();
  else syncActions();
 }

 function present(title,meta,content,compare=false){
  $('wiki-detail-title').textContent=title;
  $('wiki-detail-meta').textContent=meta;
  dialog.classList.toggle('wk-comparison',compare);
  dialog.classList.toggle('wk-opening',!!content.classList?.contains('wk-entry'));
  dialog.querySelector('.wk-correction-link')?.remove();
  const top=dialog.open?dialog.scrollTop:0;
  body.replaceChildren(content);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=top;
 }
 async function copyData(r,output){
  const {x,counts}=r;
  const fields=[[t('分类'),t(x.nature||'未分类')],[t('运营状态'),t(x.state||'待核实')],
   ...[['movies','电影'],['series','剧集'],['episodes','集数']].map(([k,label])=>[t(label),counts[k].value===null?'':value(counts[k])+' ('+t(counts[k].method)+')']),
   [t('统计日期'),x.statsDate],[t('开号条件'),x.registration],[t('保号规则'),x.retention],[t('线路与访问'),x.network],[t('费用说明'),x.pricing],[t('设备上限'),x.devicePolicy],[t('客户端限制'),x.clientPolicy],
   [t('资源内容'),[...(x.contents||[]),x.extraContent].filter(Boolean).map(t).join(' · ')],[t('画质与规格'),[...(x.qualities||[]),x.extraQuality].filter(Boolean).map(t).join(' · ')],[t('简介'),x.summary],...archiveProfileFields(x).map(([k,v])=>[t(k),v])];
  const text=[x.name,...fields.filter(([,v])=>v).map(([k,v])=>k+'：'+publicWikiText(v)),wikiEntry(x).url].join('\n');
  try{await navigator.clipboard.writeText(text);output.textContent=tr('已复制档案资料','Profile data copied')}
  catch{const input=el('textarea');input.readOnly=true;input.value=text;input.setAttribute('aria-label',tr('待复制内容','Text to copy'));output.replaceChildren(tr('请长按复制内容','Select and copy the text'),input);input.focus();input.select()}
 }
 async function copyProfile(r,output){
  const url=wikiEntry(r.x).url;
  try{
   await navigator.clipboard.writeText(url);
   output.textContent=tr('已复制档案链接','Profile link copied');
  }catch{
   const input=el('input');input.readOnly=true;input.value=url;
   input.setAttribute('aria-label',tr('档案链接','Profile URL'));
   output.replaceChildren(tr('请长按复制链接','Select and copy the link'),input);
   input.focus();input.select();
  }
 }
 // Presentation-only: never treat an explicit numeric zero as missing data.
 function hasProfileValue(v){
  const text=String(v??'').trim().replace(/[。！!]+$/u,'');
  return !!text&&!/^(?:—|–|-|未提供|暂无|暂无资料|暂无补充资料|暂无简介|待补充|待核实|未知|未注明|未填写|未公布|不详|N\/?A|Not provided|Unknown|Pending|No additional details|具体资源特色与服务配置尚待补充)$/iu.test(text);
 }
 function profileMetrics(r){
  const metrics=el('section',undefined,'wk-profile-metrics wk-adaptive-metrics');
  const scoreCell=el('button',undefined,'wk-profile-review-link');scoreCell.type='button';
  const scoreNumber=el('strong'),scoreNote=el('small'),ratingTitle=el('span',tr('社区评分','Community rating'));
  scoreCell.append(ratingTitle,scoreNumber,scoreNote,el('span','›','wk-review-arrow'));
  const paintScore=rating=>{
   const parts=ratingParts(rating);
   scoreNumber.textContent=parts.length?parts[0][0]+' ★ '+parts[0][1].score.toFixed(1):tr('参与评价','Share a review');
   scoreNote.textContent=parts.length>1?parts[1][0]+' ★ '+parts[1][1].score.toFixed(1):parts.length?parts[0][1].count+tr(' 条评分',' ratings'):tr('分享真实使用体验','Share your experience');
   scoreCell.classList.toggle('wk-has-rating',parts.length>0);
  };paintScore(ratingMap.get(keyOf(r)));
  if(!ratingsReady&&!ratingMap.has(keyOf(r)))scoreNote.textContent=tr('评分读取中…','Loading ratings…');
  const rows=[[t('电影'),r.counts.movies,tr('部','titles')],[t('剧集'),r.counts.series,tr('部','titles')],[t('集数'),r.counts.episodes,tr('集','episodes')]].filter(([,m])=>m.value!=null);
  const sharedMethod=rows.length>1&&rows.every(([,m])=>m.method===rows[0][1].method)?rows[0][1].method:'';
  for(const [label,m,unit] of rows){
   const cell=el('div',undefined,'wk-profile-metric');
   cell.append(el('span',label),el('strong',value(m)),el('small',sharedMethod?unit:unit+' · '+t(m.method)));metrics.append(cell);
  }
  return {metrics,scoreCell,paintScore,sharedMethod};
 }
 function showEntry(r){
  const stage=el('section',undefined,'wk-entry');
  const emblem=el('div',undefined,'wk-entry-emblem');
  emblem.setAttribute('aria-hidden','true');
  const mark=r.x.name?cover(r.x):el('span','良','wk-directory-cover');
  emblem.append(mark);
  const label=el('div',tr('正在打开档案','Opening profile'),'wk-entry-label');
  label.setAttribute('role','status');
  stage.append(emblem,label);
  present(r.x.name||tr('服务器档案','Server profile'),'LIANGYOU · EMBY WIKI',stage);
  dialog.scrollTop=0;
  return label;
 }
 async function open(r){
  const key=keyOf(r),seq=++detailSeq;
  let slow;
  try{
   let d=cachedProfile(key);
   if(!d){
    const pending=getProfile(key);
    const label=showEntry(r);
    slow=setTimeout(()=>{
     if(seq===detailSeq&&label.isConnected)label.textContent=tr('连接较慢，请稍候','Still connecting…');
    },4500);
    d=await pending;
    if(seq!==detailSeq||!dialog.open)return;
   }
   const row=indexRecord(d.item,v=>labels[v]||v);
   known.set(key,row);
   renderProfile(row);
  }catch(e){
   if(seq!==detailSeq||(!dialog.open&&slow!==undefined))return;
   const panel=el('div',undefined,'wk-empty');
   panel.append(el('p',e.message),action(tr('重新加载','Retry'),()=>open(r),'wk-button wk-secondary'));
   present(r.x.name||tr('服务器档案','Server profile'),'EMBY WIKI',panel);
  }finally{clearTimeout(slow)}
 }
 function renderProfile(r){
  const {x}=r;if(active!==keyOf(r))detailTab='profile';active=keyOf(r);
  const fragment=document.createDocumentFragment(),bar=el('div',undefined,'wk-profile-actions');
  const output=el('div',undefined,'wk-hint');output.id='wiki-share-status';output.setAttribute('role','status');
  bar.append(saveButton(r),pickButton(r),action(tr('复制链接','Copy link'),()=>copyProfile(r,output)),
   action(tr('复制摘要','Copy summary'),()=>copyData(r,output)));
  const content=details(x,{compact:true});
  // Even links supplied by contributors must not lead back to the resource hub.
  const project=new URL('./',location.href);
  for(const a of content.querySelectorAll('a[href]')){
   const url=new URL(a.href);
   if(url.origin===project.origin&&(url.pathname.startsWith(project.pathname)||url.pathname===project.pathname.slice(0,-1)))a.remove();
  }
  const alt=content.querySelector('.wk-detail-cover');if(alt)alt.alt='';
  if(x.historicalStats&&language==='en'){
   for(const p of content.querySelectorAll('p.wk-hint'))if(p.textContent.startsWith('历史统计 · '))p.textContent='Historical figures · '+(x.statsDate||'Undated')+' · Not live';
  }
  // Remove only empty/placeholder presentation text; leave the source record intact.
  const summary=content.querySelector('.wk-detail-hero p');
  if(summary&&!hasProfileValue(summary.textContent))summary.remove();
  localizeDisplay(content);
  const head=el('section',undefined,'wk-profile-hero');
  const hero=content.querySelector('.wk-detail-hero'),links=content.querySelector('.wk-links'),honorRow=content.querySelector('.wk-honor-row');
  if(hero?.childElementCount)head.append(hero);else{hero?.remove();head.append(cover(x))}
  if(!hero?.querySelector('p'))head.classList.add('wk-profile-compact');
  if(honorRow)head.append(honorRow);
  if(links?.childElementCount)head.append(links);
  head.append(bar,output);
  const {metrics,scoreCell,paintScore,sharedMethod}=profileMetrics(r);
  const network=String(publicWikiText(x.network||'')||'');const streams=x.archiveProfile?.streams;
  if(hasProfileValue(network)){
   const cell=el('div',undefined,'wk-profile-metric');
   cell.append(el('span',tr('线路','Network')),el('strong',network.length<=14?network:tr('详见规则','See rules')));metrics.append(cell);
  }
  if(Number.isSafeInteger(streams)&&streams>=0){
   const cell=el('div',undefined,'wk-profile-metric');
   cell.append(el('span',tr('同时播放','Streams')),el('strong',String(streams)),el('small',tr('路','streams')));metrics.append(cell);
  }
  metrics.dataset.count=String(metrics.childElementCount);
  const hasMetrics=metrics.childElementCount>0;
  if(sharedMethod)metrics.append(el('p',tr('片库统计 · ','Library counts · ')+t(sharedMethod),'wk-profile-method'));
  const groups=el('div',undefined,'wk-profile-sections'),dl=content.querySelector('dl');const profile=el('div',undefined,'wk-profile-sections'),rules=el('div',undefined,'wk-profile-sections'),statsPanel=el('div',undefined,'wk-profile-sections');
  if(dl){
   const children=Array.from(dl.children),ruleKeys=new Set(['开号条件','保号规则','费用说明','线路与访问','注册状态（参考）','同时播放（路）','设备上限','客户端限制'].map(t)),statKeys=new Set(['统计日期','录入日期','统计口径','投稿人','投稿日期','参考电影（部）','参考总集数（集）','历史剧集（部）','资料核实日期','参考说明'].map(t));
   const categories=[{title:tr('基础资料','Profile'),items:[]},{title:tr('使用规则','Usage rules'),items:[]},{title:tr('统计资料','Statistics'),items:[]}];
   for(let i=0;i+1<children.length;i+=2){const label=children[i].textContent;if(!hasProfileValue(children[i+1].textContent))continue;categories[ruleKeys.has(label)?1:statKeys.has(label)?2:0].items.push([children[i],children[i+1]])}
   for(const [i,group] of categories.entries()){if(!group.items.length)continue;const section=el('section',undefined,'wk-profile-section'),fields=el('dl');section.append(el('h3',group.title));for(const pair of group.items)fields.append(...pair);section.append(fields);[profile,rules,statsPanel][i].append(section)}
   dl.remove();
  }
  const statistics=content.querySelector('.wk-version-stats');
  if(statistics?.childElementCount){
   for(const row of statistics.querySelectorAll('.wk-version-row'))if(!Array.from(row.querySelectorAll('strong')).some(v=>hasProfileValue(v.textContent)))row.remove();
   const extra=el('details',undefined,'wk-profile-section wk-profile-stat-detail');extra.append(el('summary',tr('查看完整统计口径','View full counting methods')),statistics);statsPanel.append(extra);
  }else statistics?.remove();
  const submit=el('a',tr('纠错资料','Suggest correction'),'wk-quiet wk-correction-link');const editURL=new URL('./emby-wiki-edit.html',location.href);editURL.searchParams.set('emby',x.catalogKey);submit.href=editURL.href;
  // Empty links and empty statistics containers must not create a visible tab.
  for(const node of content.querySelectorAll('.wk-links,.wk-stats'))if(!node.childElementCount)node.remove();
  if(content.childElementCount)statsPanel.append(content);
  const hasProfile=profile.childElementCount>0,hasRules=rules.childElementCount>0,hasStats=statsPanel.childElementCount>0;
  const needsContribution=!hasProfile||!hasRules;
  const contribute=el('section',undefined,'wk-profile-contribute wk-adaptive-contribute');
  if(needsContribution){
   const copy=el('div');copy.append(el('strong',tr('共同完善档案','Help complete this profile')),el('p',tr('欢迎补充已核实的资料、线路及使用规则。','Contribute verified information, network details and usage rules.')));
   const link=el('a',tr('补充资料 ›','Contribute ›'),'wk-quiet');link.href=editURL.href;contribute.append(copy,link);
  }
  const reviews=el('div',undefined,'wk-profile-review-panel');reviews.append(mountComments(x.catalogKey,{onRating:rating=>{const previous=ratingMap.get(keyOf(r));if(rating)ratingMap.set(keyOf(r),rating);else ratingMap.delete(keyOf(r));paintScore(rating);if(previous?.score!==rating?.score||previous?.count!==rating?.count)render()}}));
  const nav=el('div',undefined,'wk-profile-tabs');nav.setAttribute('role','group');nav.setAttribute('aria-label',tr('档案分区','Profile sections'));
  const tabs=[...(hasProfile?[['profile',tr('基础资料','Profile'),profile]]:[]),...(hasRules?[['rules',tr('使用规则','Rules'),rules]]:[]),['reviews',tr('社区评价','Reviews'),reviews],...(hasStats?[['stats',tr('统计资料','Statistics'),statsPanel]]:[])];
  nav.style.setProperty('--wk-tab-count',String(tabs.length));
  function selectTab(k,scroll=false){detailTab=k;for(const [id,,panel] of tabs){panel.hidden=id!==k;setPressed(nav.querySelector('[data-tab='+id+']'),id===k)}if(scroll)nav.scrollIntoView({block:'nearest',behavior:'smooth'})}
  for(const [id,label,panel] of tabs){const b=action(label,()=>selectTab(id),'wk-profile-tab');b.dataset.tab=id;nav.append(b);groups.append(panel)}
  selectTab(tabs.some(([id])=>id===detailTab)?detailTab:hasProfile?'profile':hasRules?'rules':'reviews');
  scoreCell.onclick=()=>selectTab('reviews',true);
  fragment.append(head);if(hasMetrics)fragment.append(metrics);fragment.append(scoreCell);
  if(needsContribution)fragment.append(contribute);
  fragment.append(nav,groups);
  const meta=[hasProfileValue(x.nature)&&x.nature!=='未分类'?t(x.nature):'',hasProfileValue(x.state)?t(x.state):''].filter(Boolean);
  present(x.name,meta.length?meta.join(' · '):tr('服务器档案 · 资料待完善','Server profile · Contributions welcome'),fragment);
  $('wiki-detail-close').before(submit);
  nav.style.top=dialog.querySelector('.wk-dialog-head').offsetHeight+'px';
  syncActions();
 }
 async function compare(){
  const selected=[...picks].map(find).filter(Boolean);
  if(selected.length<2)return;
  const seq=++detailSeq;active='compare';
  present(tr('服务器对比','Compare servers'),'EMBY WIKI',el('p',tr('正在读取档案…','Loading profiles…'),'wk-empty'),true);
  try{const chosen=await Promise.all(selected.map(async r=>indexRecord((await getProfile(keyOf(r))).item,v=>labels[v]||v)));
   if(seq!==detailSeq||!dialog.open)return;renderComparison(chosen);
  }catch(e){if(seq!==detailSeq||!dialog.open)return;const panel=el('div',undefined,'wk-empty');panel.append(el('p',e.message),action(tr('重新加载','Retry'),compare,'wk-button wk-secondary'));present(tr('服务器对比','Compare servers'),'EMBY WIKI',panel,true);}
 }
 function renderComparison(chosen){
  active='compare';
  const table=el('table'),head=table.createTHead().insertRow(),tbody=table.createTBody();
  table.className='wk-table';
  head.append(el('th',tr('项目','Field')));
  for(const {x} of chosen){
   const cell=el('th',x.name);cell.scope='col';head.append(cell);
  }
  function field(label,get){
   const values=chosen.map(get);
   if(values.every(v=>!v))return;
   const row=tbody.insertRow(),cell=el('th',label);cell.scope='row';row.append(cell);
   for(const v of values)row.append(el('td',publicWikiText(v)||'—'));
  }
  field(t('分类'),({x})=>t(x.nature||'未分类'));
  field(t('运营状态'),({x})=>t(x.state||'待核实'));
  for(const [key,label] of [['movies','电影'],['series','剧集'],['episodes','集数']]){
   field(t(label),({counts})=>{
    const m=counts[key];return m.value==null?'':value(m)+'\n'+t(m.method);
   });
  }
  field(t('统计时间'),({x})=>dateLabel(x));
  for(const [key,label] of [['qualities','画质与规格'],['contents','资源内容']]){
   field(t(label),({x})=>[...(x[key]||[]).map(t),key==='qualities'?x.extraQuality:x.extraContent].filter(Boolean).join(' · '));
  }
  for(const [key,label] of [['registration','开号条件'],['retention','保号规则'],['pricing','费用说明'],['network','线路与访问'],['devicePolicy','设备上限'],['clientPolicy','客户端限制']])field(t(label),({x})=>x[key]);
  const wrap=el('div',undefined,'wk-table-wrap');wrap.tabIndex=0;
  if(chosen.length===3)wrap.classList.add('wk-three');
  wrap.append(table);
  const content=document.createDocumentFragment();
  content.append(el('p',tr('优先展示不含多版本的数量。横线表示缺少资料，日期和统计口径可能不同。','Counts exclude alternate versions when available. A dash means missing data. Dates and methods may differ.'),'wk-hint'),wrap);
  if(chosen.length===3)content.prepend(el('p',tr('左右滑动查看全部 3 台 →','Swipe sideways to see all three →'),'wk-swipe-hint'));
  present(tr('服务器对比','Compare servers'),'EMBY WIKI  /  '+chosen.length,content,true);
 }
 $('wiki-compare').onclick=compare;
 $('wiki-detail-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  dialog.classList.remove('wk-opening');
  detailSeq++;active=null;detailTab='profile';body.replaceChildren();
  if(new URL(location.href).searchParams.has('emby')){
   const url=new URL(location.href);url.searchParams.delete('emby');history.replaceState(history.state,'',url);
  }
 });
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
 });
 function refreshDialog(){
  if(!dialog.open)return;
  if(active==='compare'&&picks.size>=2)compare();
  else if(find(active))open(find(active));
  else dialog.close();
 }
 function syncLanguage(next){
  if(!['en','zh'].includes(next)||language===next)return;
  language=next;syncStatic();render();refreshDialog();
  if(failed&&!loaded)renderError();
 }
 for(const b of langButtons)b.onclick=()=>{setPreferredLanguage(b.dataset.wikiLang);syncLanguage(b.dataset.wikiLang)};
 window.addEventListener('storage',e=>{
  if(e.key==='liangyou-site-language')syncLanguage(e.newValue);
  if(e.key===savedKey||e.key===null)refreshSaved();
 });
 window.addEventListener('pageshow',e=>{
  if(e.persisted){syncLanguage(preferredLanguage());refreshSaved()}
 });
 function renderError(){
  $('wiki-count').textContent=tr('档案暂时无法加载','Profiles unavailable');
  list.replaceChildren(el('p',tr('请检查网络后重新加载。','Check your connection and try again.'),'wk-empty'));
 }
 function receive(data){
  rows=data.items.map(x=>indexRecord(x,v=>labels[v]||v));matches=rows;
  for(const row of rows)known.set(keyOf(row),row);
  pageInfo={total:data.total,overview:data.overview,hidden:data.hidden||[]};page=data.page;
  loaded=true;partial=data.partial;render();
 }
 let ratingsAt=0;
 async function refreshRatings(force=false){if(ratingsLoading||(!force&&ratingsReady&&Date.now()-ratingsAt<45000))return;ratingsLoading=true;try{const values=await fetchRatingDirectory();ratingMap.clear();for(const [key,v] of Object.entries(values)){if(Number.isFinite(v.score)&&v.score>=1&&v.score<=5&&Number.isSafeInteger(v.count)&&v.count>0)ratingMap.set(key,v)}ratingsAt=Date.now();ratingsReady=true;if(loaded)render()}catch{ratingsReady=false}finally{ratingsLoading=false}}
 async function load(force=false,nextPage=page){
  clearTimeout(searchTimer);const seq=++loadSeq;
  refreshRatings(force);
  if(refresh)refresh.disabled=true;loading=true;failed=false;notice='';feedback();
  list.setAttribute('aria-busy','true');if(!loaded)syncStatic();syncSaved();
  try{
   const result=await getPage({force,page:nextPage,query:search.value,nature:nature.value,state:state.value,stats:pressed(stats),saved:pressed(saved)?favorites:null,sort:sort.value});
   if(seq!==loadSeq)return false;
   receive(result);
   if(force)refreshDialog();
   return true;
  }catch(error){
   if(seq!==loadSeq)return false;
   failed=true;if(!loaded)renderError();else notice=error.message||tr('暂时无法同步，请重试。','Unable to refresh. Try again.');
   console.warn('Emby Wiki:',error);return false;
  }finally{
   if(seq===loadSeq){loading=false;if(refresh)refresh.disabled=false;list.setAttribute('aria-busy','false');window.wikiReady?.();feedback();}
  }
 }
 $('wiki-retry').onclick=()=>load(true);

 search.value=(new URL(location.href).searchParams.get('q')||'').slice(0,100);
 syncSaved();
 load();
 if(requested){
  const key=catalogKey(requested);
  if(key&&key.length<=150)open({x:{catalogKey:key,name:''}});
 }
}
