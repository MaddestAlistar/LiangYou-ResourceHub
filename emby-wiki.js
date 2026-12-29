import {rememberVisit,recentPanel,createExplore,extraChoices,fellow,medalsPanel,mailbox} from './emby-wiki-explore.mjs?v=ly50';
import {landingPage,getPage,getProfile,cachedProfile,indexRecord,wikiEntry} from './emby-wiki-gateway.mjs?v=ly50';
import {preferredLanguage,setPreferredLanguage} from './emby-wiki-lang.mjs?v=20261112.square1';
import {catalogKey} from './emby-wiki-overrides.mjs?v=20261220.avatarEdit1';
import {avatarSources,attachWikiAvatar} from './emby-wiki-icons.mjs?v=20261220.avatarEdit1';
import {NATURES,STATES} from './emby-wiki-schema.mjs';
import {el,details,safeCover,archiveProfileFields,publicWikiText} from './emby-wiki-ui.mjs?v=ly46';

import {seatNames,honorRoll,setVisibility,profile,rename,getMerit,rankOf,ROOT,KEY,token,loginUI,sessionExpiry,mountComments,fetchWikiSummary} from './emby-wiki-comments.mjs?v=ly50';

const $=id=>document.getElementById(id),root=$('emby-wiki');
if(root){
 const list=$('wiki-list'),search=$('wiki-search'),nature=$('wiki-nature'),state=$('wiki-state'),sort=$('wiki-sort');
 const dialog=$('wiki-detail'),body=$('wiki-detail-content'),pageSelect=$('wiki-page');
 const access=$('wiki-access'),saved=$('wiki-saved'),stats=$('wiki-stats'),reset=$('wiki-reset');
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
 const ratingMap=new Map(),alerts=new Map();
 let cachedAt=0,paintDetail=null,slowTimer,slowLoading=false;
 const openOnly=$('wiki-open'),allButton=$('wiki-all'),recent=$('wiki-recent');
 let ratingsReady=false,ratingsLoading=false,detailTab='profile';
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
 Object.assign(labels,{'开放注册':'Open','关闭注册':'Closed','限时开放':'Limited','邀请制':'Invite only'});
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
  search.placeholder=matchMedia('(max-width:375px)').matches?tr('搜名称、别名','Find a server'):tr('搜索名称、别名、线路','Name or network');
  allButton.textContent=tr('全部','All');openOnly.textContent=tr('开放注册','Open');
  recent.textContent=tr('足迹阁','Recent');
  recent.title=tr('查看最近浏览的服务器','Recently viewed');
  recent.onclick=()=>recentPanel(hall,visit,language);
  $('wiki-retry').textContent=tr('重新加载','Retry');
  $('wiki-filter-toggle').textContent=tr('筛选','Filters');$('wiki-directory-title').textContent=tr('服务器目录','Server directory');$('wiki-tagline').textContent=tr('服务器档案 · 社区评价 · 数据对比','Server profiles · Community reviews · Compare');
  search.setAttribute('aria-label',tr('搜索 Emby 服务器','Search Emby servers'));
  options(nature,tr('服务器性质','Category'),[['',tr('全部分类','Category')],...NATURES.map(n=>[n,t(n)]),['unknown',t('未分类')]]);
  options(state,t('运营状态'),[['',tr('全部状态','Status')],...[...STATES,'待核实'].map(s=>[s,t(s)])]);
  options(access,tr('注册状态','Registration'),[['',tr('全部注册状态','Any access')],...['开放注册','限时开放','邀请制','关闭注册','待核实'].map(k=>[k,t(k)])]);
  $('lx-find').querySelector('span').textContent=tr('寻仙阁','Match');
  $('lx-find').querySelector('small').textContent=tr('智能选服','Servers');
  $('lx-network').querySelector('span').textContent=tr('灵网图谱','Network');
  $('lx-network').querySelector('small').textContent=tr('地区实测','Reports');
  options(sort,tr('档案排序','Sort by'),[['name',tr('名称 A–Z','Name A–Z')],['movies',tr('电影最多','Most movies')],
   ['series',tr('剧集最多','Most series')],['rating',tr('加权口碑','Weighted rating')],['reviewCount',tr('评价最多','Most reviewed')],['statsDate',tr('最新统计','Latest stats')],['updatedAt',tr('最近更新','Updated')]]);
  sort.title=tr('名称按 A–Z 及拼音排列，同系列相邻，数字在后','A–Z and pinyin, grouped by family, numbers last');
  stats.textContent=tr('已统计','With stats');reset.textContent=tr('重置','Reset');
  saved.title=tr('查看收藏的服务器','View saved servers');
  overview?.setAttribute('aria-label',tr('档案总览','Directory overview'));
  if(refresh)refresh.textContent=tr('刷新资料','Refresh');syncView();
  $('wiki-pages').setAttribute('aria-label',tr('档案翻页','Pages'));
  pageSelect.setAttribute('aria-label',tr('跳转到指定页','Go to page'));
  $('wiki-prev').textContent=tr('上一页','Previous');$('wiki-more').textContent=tr('下一页','Next');
  $('wiki-back').textContent=tr('↑ 返回筛选','↑ Back to filters');
  $('wiki-clear').textContent=tr('清空','Clear');
  $('wiki-detail-close').textContent=tr('关闭 ×','Close ×');
  $('wiki-detail-close').setAttribute('aria-label',tr('关闭档案','Close dialog'));
  $('wiki-note').textContent=tr('运营状态与片库数量为档案记录，非实时监测。统计日期和多版本口径可能不同，请以官方公告为准。同境界良友阁标识优先。',
   'These records are not live. Dates and counting methods vary. Check official announcements for current rules. At the same realm, Liangyou Guild members rank first.');
  if(!loaded&&!failed){
   renderOverview();
   $('wiki-count').textContent=tr('正在读取档案…','Loading profiles…');
   list.replaceChildren(...Array.from({length:6},()=>{const tile=el('div',undefined,'wk-directory-skeleton');tile.setAttribute('aria-hidden','true');tile.append(el('span'),el('span'),el('span'));return tile}));
  }
 }
 function feedback(){
  const msg=$('wiki-message'),retry=$('wiki-retry');
  const text=notice||(!loading&&partial?tr('部分资料未能同步，当前显示可用档案。','Partial results, try refreshing.'):'');
  msg.textContent=failed&&!loaded?'':text;
  retry.hidden=loading||!(failed||partial);
  const title=$('wiki-count');
  title.textContent=loading&&cachedAt?tr('缓存更新中','Refreshing…'):
   loading&&slowLoading?tr('连接较慢…','Still loading…'):
   loading&&loaded?tr('更新中…','Updating…'):
   loaded?tr('共 '+pageInfo.total+' 台',pageInfo.total+' found'):
   failed?tr('加载失败','Unavailable'):tr('读取中…','Loading…');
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
  if(account)favorites=new Set([...shelf.values()].filter(v=>v.star).map(v=>v.k));
  saved.textContent=tr('收藏','Saved')+(favorites.size?' '+favorites.size:'');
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
 function freshness(x){
  const iso=x.archiveProfile?.date||x.statsDate;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return null;
  const age=Math.floor((Date.now()+28800000-Date.parse(iso+'T00:00:00Z'))/86400000);
  if(!Number.isFinite(age)||age<0)return null;
  return {old:age>=90,iso,label:x.archiveProfile?.date?tr('档案日期','Profile dated'):x.ownerStatsActive?tr('片库录入','Library recorded'):tr('片库统计','Library stats')};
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
   if(token()){bookmark(r.x);return}const result=toggleSaved(r.x);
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
 function scoreBox(r){
  const rating=ratingMap.get(keyOf(r)),score=el('div',undefined,'wk-directory-count wk-directory-rating');
  for(const [label,value] of ratingParts(rating)){
   const caption=label===tr('已验证','Verified')?tr('站内','Site'):label;
   score.append(el('span',caption+' '+value.count+tr('条','')),el('strong','★ '+value.score.toFixed(1)));
  }
  if(!rating)score.append(el('span',tr('评分','Rating')),el('strong','—'));
  score.title=rating?ratingParts(rating).map(([label,v])=>label+' '+v.score.toFixed(1)+' ('+v.count+')').join(' · '):tr(ratingsReady?'暂无评分':'评分暂未加载',ratingsReady?'Not rated':'Rating unavailable');
  return score;
 }
 function updateWarning(node,key){
  const n=alerts.get(key);
  node.hidden=!n;
  if(n)node.textContent=tr('24h · '+n+' 人反馈异常','24h · '+n+' issue reports');
 }
 // Late summary requests must not replace cards, controls or focused inputs.
 function patchScores(){
  for(const tile of list.querySelectorAll('.wk-directory-card')){
   const key=tile.querySelector('[data-save]').dataset.save,row=find(key);
   if(!row)continue;
   const old=tile.querySelector('.wk-directory-rating'),next=scoreBox(row);
   if(!old.isEqualNode(next))old.replaceWith(next);
   updateWarning(tile.querySelector('.wk-health'),key);
  }
  if(dialog.open&&active==='compare')body.querySelector('.wk-table-wrap')?.dispatchEvent(new Event('wiki-ratings'));
  else if(dialog.open&&active)paintDetail?.(ratingMap.get(active));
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
  numbers.append(scoreBox(r));
  const warning=el('span',undefined,'wk-health');
  updateWarning(warning,keyOf(r));

  const meta=el('div',undefined,'wk-directory-method');
  if(dateLabel(x))meta.append(el('span',dateLabel(x),'wk-stat-date'));
  if(method(r))meta.append(el('span',method(r),'wk-method'));
  if(x.signup&&x.state==='正常运营'&&x.signup!=='待核实'){
   const reg=el('span',t(x.signup),'lx-reg');reg.classList.toggle('wk-closed',x.signup==='关闭注册');
   meta.append(reg);
  }
  const fresh=freshness(x);if(fresh?.old)meta.append(el('span',tr('统计较早','Older stats'),'wk-aged'));
  meta.append(warning);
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
  overview.hidden=false;
  const data=[
   [tr('收录','Total'),pageInfo.overview.all,()=>{clearFilters();changed()},unfiltered()],
   [tr('正常运营','Active'),pageInfo.overview.operating,()=>{state.value=state.value==='正常运营'?'':'正常运营';changed()},state.value==='正常运营'],
   ...['公益服','公费服'].map((k,i)=>[t(k),i?pageInfo.overview.sponsored:pageInfo.overview.community,()=>{nature.value=nature.value===k?'':k;changed()},nature.value===k])
  ];
  for(const [i,[label,count,fn,selected]] of data.entries()){
   let b=overview.children[i];
   if(!b){b=action('',fn,'wk-overview-tile');b.append(el('span'),el('strong'));overview.append(b)}
   b.firstChild.textContent=label;b.lastChild.textContent=loaded?numberFormat.format(count):'—';
   setPressed(b,selected);
  }
 }
 function unfiltered(){return !search.value&&!nature.value&&!state.value&&!access.value&&sort.value==='name'&&![stats,saved].some(pressed)}
 function syncFilters(){
  reset.hidden=unfiltered();setPressed(allButton,reset.hidden);
  setPressed(openOnly,access.value==='开放注册');
  renderOverview();filterSummary();
 }
 function showPage(){
  const total=pageInfo.total,pages=Math.max(1,Math.ceil(total/pageSize));
  page=Math.max(1,Math.min(page,pages));
  feedback();
  $('wiki-back').hidden=total<=4;
  $('wiki-pages').hidden=pages<=1;
  $('wiki-prev').disabled=page===1;$('wiki-more').disabled=page>=pages;
  pageSelect.replaceChildren(...Array.from({length:pages},(_,i)=>{
   const label=(i+1)+' / '+pages;
   const o=new Option(label,String(i+1));
   return o;
  }));
  pageSelect.value=String(page);
  if(matches.length){
   const children=Array.from(list.children);
   const cards=matches.map((r,i)=>{
    // A saved preview and a fresh response can have different key order.
    // Preserve the avatar, controls and focus when display values are identical.
    const {x,counts}=r;
    const previous=children[i],signature=JSON.stringify([language,x.catalogKey,x.id,x.name,x.catalogBaseName,x.nature,x.state,
     x.signup,x.coverUrl,x.avatarOverrideUrl,x.statsDate,x.updatedAt,x.aliases||[],x.wikiHonorTags||[],
     !!x.ownerStatsActive,!!x.historicalStats,counts]);
    if(previous?.wkRecord===signature)return previous;
    const tile=card(r);tile.wkRecord=signature;return tile;
   });
   for(let i=0;i<cards.length;i++){
    if(!children[i])list.append(cards[i]);
    else if(children[i]!==cards[i])children[i].replaceWith(cards[i]);
   }
   for(const extra of children.slice(cards.length))extra.remove();
  }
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
 function filterSummary(){
  const box=$('lx-filters');box.replaceChildren();
  for(const c of [nature,state,access,sort]){
   if(!c.value||c===sort&&sort.value==='name'||c===access&&c.value==='开放注册')continue;
   const b=action(c.selectedOptions[0].textContent+' ×',()=>{c.value=c===sort?'name':'';changed()},'lx-chip');box.append(b);
  }
  if(pressed(stats))box.append(action(tr('已统计 ×','With stats ×'),()=>{setPressed(stats,false);changed()},'lx-chip'));
  if(access.value||/开放注册|可注册|开注/.test(search.value))box.append(el('small',tr('注册状态取自档案，开放时间以公告为准。','Registration is based on records. Check announcements.')));
  if(sort.value==='rating')box.append(el('small',tr('站内评价优先，历史估分单列其后。排名按同类均分加权 5 条，星级保留原分。','Member reviews first, then archive estimates. Ranking uses five prior votes.')));
  box.hidden=!box.childElementCount;
 }
 function urlFilters(){
  const url=new URL(location.href);
  for(const [key,v] of Object.entries({q:search.value,nature:nature.value,state:state.value,access:access.value,sort:sort.value==='name'?'':sort.value,stats:pressed(stats)?'1':'',page:page>1&&!pressed(saved)?String(page):''})){
   if(v)url.searchParams.set(key,v);else url.searchParams.delete(key);
  }
  if(url.href!==location.href)history.replaceState(history.state,'',url);
 }
 function render(){
  syncSaved();feedback();syncFilters();
  if(!loaded)return;
  showPage();
 }
 function changed(typing=false){
  notice='';clearTimeout(searchTimer);clearTimeout(slowTimer);++loadSeq;loading=false;
  cachedAt=0;syncFilters();
  if(typing===true)searchTimer=setTimeout(()=>load(false,1),260);
  else load(false,1);
 }
 function clearFilters(){
  search.value=nature.value=state.value=access.value='';sort.value='name';
  for(const b of [saved,stats])setPressed(b,false);
 }
 function clearAll(){clearFilters();changed();search.focus({preventScroll:true})}
 search.oninput=e=>{if(!e.isComposing)changed(true)};
 search.addEventListener('compositionend',()=>changed(true));
 search.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();changed();search.blur()}});
 allButton.onclick=()=>{clearFilters();changed()};
 openOnly.onclick=()=>{access.value=access.value==='开放注册'?'':'开放注册';changed()};
 nature.onchange=state.onchange=access.onchange=sort.onchange=changed;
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
  if(compare||!content.querySelector?.('.wk-profile-tabs'))paintDetail=null;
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
   [t('统计日期'),x.statsDate],[t(x.state==='已停服'?'历史开号条件':'开号条件'),x.registration],[t('保号规则'),x.retention],[t('线路与访问'),x.network],[t('费用说明'),x.pricing],[t('设备上限'),x.devicePolicy],[t('客户端限制'),x.clientPolicy],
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
 async function open(r,reviews=false){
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
   renderProfile(row);rememberVisit(row.x);if(reviews)navToReviews();
  }catch(e){
   if(seq!==detailSeq||(!dialog.open&&slow!==undefined))return;
   const panel=el('div',undefined,'wk-empty');
   panel.append(el('p',e.message),action(tr('重新加载','Retry'),()=>open(r),'wk-button wk-secondary'));
   present(r.x.name||tr('服务器档案','Server profile'),'EMBY WIKI',panel);
  }finally{clearTimeout(slow)}
 }
 function navToReviews(){body.querySelector('.wk-profile-tab[data-tab=reviews]')?.click()}
 function renderProfile(r){
  const {x}=r;if(active!==keyOf(r))detailTab='profile';active=keyOf(r);
  const fragment=document.createDocumentFragment(),bar=el('div',undefined,'wk-profile-actions');
  const output=el('div',undefined,'wk-hint');output.id='wiki-share-status';output.setAttribute('role','status');
  const manage=action(tr('加入我的 · 使用与账本','My server · Manage'),()=>showShelf(x));manage.style.gridColumn='1 / -1';bar.append(manage,saveButton(r),pickButton(r),action(tr('复制链接','Copy link'),()=>copyProfile(r,output)),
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
  if(x.state==='已停服')head.append(el('p',tr('已停服 · 下列规则和入口仅作历史留档。','Closed. Rules and links are historical.'),'lx-state'));
  else if(x.signup)head.append(el('p',tr('注册参考 · ','Access · ')+t(x.signup),'lx-state'));
  if(links?.childElementCount)head.append(links);
  head.append(bar,output);
  const {metrics,scoreCell,paintScore,sharedMethod}=profileMetrics(r);
  paintDetail=paintScore;
  const fresh=freshness(x);
  if(fresh){
   const line=el('p',fresh.label+' · '+fresh.iso+(fresh.old?tr(' · 已过 90 天，建议核实',' · 90+ days old, check for updates'):''),'wk-datestamp');
   if(fresh.old)line.classList.add('wk-aged');
   head.insertBefore(line,bar);
  }
  const terms=el('dl',undefined,'wk-key-facts');
  for(const [label,v] of [['费用说明',x.pricing],['线路与访问',x.network],['保号规则',x.retention],['设备上限',x.devicePolicy]]){
   const text=publicWikiText(v||'');if(!hasProfileValue(text))continue;
   terms.append(el('dt',t(label)),el('dd',text));
  }
  if(token())fellow('explore',{k:x.catalogKey}).catch(()=>{});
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
   const children=Array.from(dl.children),ruleKeys=new Set(['历史开号条件','开号条件','保号规则','费用说明','线路与访问','注册状态（参考）','同时播放（路）','设备上限','客户端限制'].map(t)),statKeys=new Set(['统计日期','录入日期','统计口径','投稿人','投稿日期','参考电影（部）','参考总集数（集）','历史剧集（部）','资料核实日期','参考说明'].map(t));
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
  if(statsPanel.childElementCount)statsPanel.prepend(explore.timeline(x));
  else if(profile.childElementCount)profile.append(explore.timeline(x));
  else rules.append(explore.timeline(x));
  const hasProfile=profile.childElementCount>0,hasRules=rules.childElementCount>0,hasStats=statsPanel.childElementCount>0;
  const needsContribution=!hasProfile||!hasRules;
  const contribute=el('section',undefined,'wk-profile-contribute wk-adaptive-contribute');
  if(needsContribution){
   const copy=el('div');copy.append(el('strong',tr('共同完善档案','Help complete this profile')),el('p',tr('欢迎补充已核实的资料、线路及使用规则。','Contribute verified information, network details and usage rules.')));
   const link=el('a',tr('补充资料 ›','Contribute ›'),'wk-quiet');link.href=editURL.href;contribute.append(copy,link);
  }
  const reviews=el('div',undefined,'wk-profile-review-panel');
  let comments=null;
  function showReviews(){
   if(comments)return;
   comments=mountComments(x.catalogKey,{onRating:rating=>{
    if(!reviews.isConnected||active!==keyOf(r))return;
    if(rating)ratingMap.set(keyOf(r),rating);else ratingMap.delete(keyOf(r));
    patchScores();
   }});
   reviews.prepend(comments);
  }
  reviews.append(action(tr('宗主申请与进度','Apply to moderate'),()=>claimOwner(x),'wk-quiet'));
  const nav=el('div',undefined,'wk-profile-tabs');nav.setAttribute('role','group');nav.setAttribute('aria-label',tr('档案分区','Profile sections'));
  const tabs=[...(hasProfile?[['profile',tr('基础资料','Profile'),profile]]:[]),...(hasRules?[['rules',tr('使用规则','Rules'),rules]]:[]),['reviews',tr('社区评价','Reviews'),reviews],...(hasStats?[['stats',tr('统计资料','Statistics'),statsPanel]]:[])];
  nav.style.setProperty('--wk-tab-count',String(tabs.length));
  function selectTab(k,scroll=false){detailTab=k;if(k==='reviews')showReviews();for(const [id,,panel] of tabs){panel.hidden=id!==k;setPressed(nav.querySelector('[data-tab='+id+']'),id===k)}if(scroll)nav.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
  for(const [id,label,panel] of tabs){const b=action(label,()=>selectTab(id),'wk-profile-tab');b.dataset.tab=id;nav.append(b);groups.append(panel)}
  selectTab(tabs.some(([id])=>id===detailTab)?detailTab:hasProfile?'profile':hasRules?'rules':hasStats?'stats':'reviews');
  scoreCell.onclick=()=>selectTab('reviews',true);
  if(terms.childElementCount){
   const termsBox=el('div',undefined,'wk-facts');
   const more=action(tr('全部规则 ›','All rules ›'),()=>selectTab('rules',true));
   termsBox.append(terms);if(hasRules)termsBox.append(more);head.insertBefore(termsBox,bar);
  }
  fragment.append(head,scoreCell);
  const entries=el('div',undefined,'hall-entries');
  const liveButton=action(tr('天机阁 ↗','Live reports'),()=>pulse(x),''),guildButton=action(tr('宗门 ↗','Server hub'),()=>community(x),'');
  liveButton.append(el('small',tr('24 小时反馈','Last 24 hours')));guildButton.append(el('small',tr('公告 · 投票 · 讨论','News · Polls · Talk')));
  entries.append(liveButton,guildButton);
  fragment.append(nav,entries);
  if(hasMetrics)fragment.append(metrics);
  fragment.append(groups);
  if(needsContribution)fragment.append(contribute);
  const meta=[hasProfileValue(x.nature)&&x.nature!=='未分类'?t(x.nature):'',hasProfileValue(x.state)?t(x.state):''].filter(Boolean);
  present(x.name,meta.length?meta.join(' · '):tr('服务器档案 · 资料待完善','Server profile · Contributions welcome'),fragment);
  $('wiki-detail-close').before(submit);
  nav.style.top=dialog.querySelector('.wk-dialog-head').offsetHeight+'px';
  syncActions();
 }
 async function compare(){
  const selected=[...picks].map(key=>find(key)||{x:{catalogKey:key}});
  if(selected.length<2)return;
  const seq=++detailSeq;active='compare';
  present(tr('服务器对比','Compare servers'),'EMBY WIKI',el('p',tr('正在读取档案…','Loading profiles…'),'wk-empty'),true);
  try{const chosen=await Promise.all(selected.map(async r=>indexRecord((await getProfile(keyOf(r))).item,v=>labels[v]||v)));
   if(seq!==detailSeq||!dialog.open)return;
   for(const row of chosen)known.set(keyOf(row),row);
   syncActions();renderComparison(chosen);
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
  field(tr('同时播放','Streams'),({x})=>Number.isSafeInteger(x.archiveProfile?.streams)?String(x.archiveProfile.streams)+tr(' 路',' streams'):'');
  field(tr('注册参考','Registration'),({x})=>t(x.signup||'待核实'));
  for(const [key,label] of [['qualities','画质与规格'],['contents','资源内容']]){
   field(t(label),({x})=>[...(x[key]||[]).map(t),key==='qualities'?x.extraQuality:x.extraContent].filter(Boolean).join(' · '));
  }
  for(const [key,label] of [['registration','开号条件'],['retention','保号规则'],['pricing','费用说明'],['network','线路与访问'],['devicePolicy','设备上限'],['clientPolicy','客户端限制']])field(t(label),({x})=>key==='registration'&&x.state==='已停服'?tr('已停服','Closed'):x[key]);
  const wrap=el('div',undefined,'wk-table-wrap');wrap.tabIndex=0;
  if(chosen.length===3)wrap.classList.add('wk-three');
  wrap.append(table);
  const content=document.createDocumentFragment();
  content.append(el('p',tr('优先展示不含多版本的数量。横线表示缺少资料，日期和统计口径可能不同。','Counts exclude alternate versions when available. A dash means missing data. Dates and methods may differ.'),'wk-hint'),wrap);
  if(chosen.length===3)content.prepend(el('p',tr('左右滑动查看全部 3 台 →','Swipe sideways to see all three →'),'wk-swipe-hint'));
  const result=el('div',undefined,'wk-hint');result.setAttribute('role','status');
  const share=action(tr('复制对比链接','Copy comparison link'),async()=>{
   const url=new URL('./emby-wiki.html',location.href);
   for(const r of chosen)url.searchParams.append('compare',keyOf(r));
   try{await navigator.clipboard.writeText(url.href);result.textContent=tr('已复制对比链接','Comparison link copied')}
   catch{const input=el('input');input.readOnly=true;input.value=url.href;input.setAttribute('aria-label',tr('对比链接','Comparison URL'));result.replaceChildren(input);input.select()}
  },'wk-share-compare');
  content.prepend(share,result);
  import('./emby-wiki-compare.mjs?v=ly50').then(({improveCompare})=>{
   if(wrap.isConnected)improveCompare({rows:chosen,table,wrap,ratings:ratingMap});
  }).catch(()=>{if(wrap.isConnected)result.textContent=tr('图表暂不可用，仍可查看下方对比。','Charts unavailable. The table remains available.')});
  present(tr('服务器对比','Compare servers'),'EMBY WIKI  /  '+chosen.length,content,true);
 }
 $('wiki-compare').onclick=compare;
 $('wiki-detail-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  dialog.classList.remove('wk-opening');
  detailSeq++;active=null;detailTab='profile';body.replaceChildren();
  paintDetail=null;
  const url=new URL(location.href);
  if(url.searchParams.has('emby')||url.searchParams.has('compare')){
   url.searchParams.delete('emby');url.searchParams.delete('compare');history.replaceState(history.state,'',url);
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
  language=next;forumOpen.textContent=tr('论道台','Forum');askButton.textContent=tr('悬赏阁','Q&A');reveal.textContent=tr('天机榜','Ranks');syncStatic();drawDock();render();refreshDialog();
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
  loaded=true;partial=data.partial;render();urlFilters();
 }
 // Only guard the initial directory. A cached page can be shown as soon as
 // its scores are ready, without waiting for page revalidation.
 let introLimit,scoreLimit;
 function finishIntro(){
  clearTimeout(introLimit);clearTimeout(scoreLimit);
  window.wikiReady?.();
 }
 function syncIntro(){
  if(!window.wikiReady||(!loaded&&!failed))return;
  if(!ratingsLoading||!matches.length){finishIntro();return}
  if(!scoreLimit)scoreLimit=setTimeout(finishIntro,2300);
 }
 let ratingsAt=0;
 async function refreshRatings(force=false){
  if(ratingsLoading||(!force&&ratingsReady&&Date.now()-ratingsAt<45000))return;
  ratingsLoading=true;
  try{
   const summary=window.wikiFirstSummary||fetchWikiSummary();
   delete window.wikiFirstSummary;
   const {ratings,alerts:flags}=await summary;
   ratingMap.clear();alerts.clear();
   for(const [key,v] of Object.entries(ratings)){
    if(Number.isFinite(v?.score)&&v.score>=1&&v.score<=5&&Number.isSafeInteger(v.count)&&v.count>0)ratingMap.set(key,v);
   }
   for(const [key,n] of Object.entries(flags))if(Number.isSafeInteger(n)&&n>=3)alerts.set(key,n);
   ratingsAt=Date.now();ratingsReady=true;patchScores();
  }catch{ratingsReady=false;alerts.clear();patchScores()}
  finally{ratingsLoading=false;syncIntro()}
 }
 async function load(force=false,nextPage=page){
  clearTimeout(searchTimer);const seq=++loadSeq;
  refreshRatings(force);
  if(refresh)refresh.disabled=true;loading=true;failed=false;notice='';slowLoading=false;
  clearTimeout(slowTimer);
  slowTimer=setTimeout(()=>{if(seq===loadSeq&&loading){slowLoading=true;feedback()}},3500);
  feedback();
  list.setAttribute('aria-busy','true');syncSaved();
  try{
   const result=await getPage({force,page:nextPage,query:search.value,nature:nature.value,state:state.value,access:access.value,stats:pressed(stats),saved:pressed(saved)?favorites:null,sort:sort.value});
   if(seq!==loadSeq)return false;
   cachedAt=0;receive(result);
   if(force)refreshDialog();
   return true;
  }catch(error){
   if(seq!==loadSeq)return false;
   failed=true;
   if(!loaded)renderError();
   else if(cachedAt)notice=tr('更新失败，正显示上次保存的目录 · ','Using a cached directory · ')+new Date(cachedAt).toLocaleTimeString(language==='zh'?'zh-CN':'en',{hour:'2-digit',minute:'2-digit'});
   else notice=error.status===429?error.message:tr('更新失败，仍显示上次结果，请重试。','Showing previous results. Please retry.');
   console.warn('Emby Wiki:',error);return false;
  }finally{
   if(seq===loadSeq){clearTimeout(slowTimer);loading=false;if(refresh)refresh.disabled=false;list.setAttribute('aria-busy','false');feedback();syncIntro();}
  }
 }
 $('wiki-retry').onclick=()=>load(true);

 // Private shelf shares the existing short-lived OTP session.
 const mine=el('dialog',undefined,'ly-shelf'),pane=el('div'),hint=el('div'),heading=el('h2'),top=el('header');
 const entry=action('个人中心',()=>{tab='全部';resetFilters();showShelf()},'wk-button wk-secondary');
 const controls=el('div');controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
 const submitLink=root.querySelector('.wk-head a');submitLink.before(controls);const forumOpen=action(tr('论道台','Forum'),()=>community({forum:true},'forum'),'wk-button forum-open');
 forumOpen.setAttribute('aria-haspopup','dialog');controls.append(entry,forumOpen);
 const css=el('style');css.textContent=`
 .ly-shelf{box-sizing:border-box;background:#101d31;color:#edf3ff;border:1px solid #354965;border-radius:22px;padding:0;width:min(540px,94vw);max-height:88dvh;overflow:auto;overscroll-behavior:contain;box-shadow:0 24px 80px #0006;font:15px/1.55 system-ui}
 .ly-shelf::backdrop{background:#020913a8;backdrop-filter:blur(5px)}
 .ly-shelf *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
 .ly-shelf header,.ly-shelf .srow{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
 .ly-shelf header{position:sticky;top:0;background:#101d31;padding:16px 18px 10px;z-index:1}
 .ly-shelf h2{font-size:20px;margin:0;color:#fff}
 .ly-shelf>div{padding:0 18px 18px;display:grid;gap:12px}
 .ly-shelf>div:empty{display:none}
 .ly-shelf button,.ly-shelf select,.ly-shelf input{font:inherit;font-size:16px;max-width:100%;color:#eef5ff;background:#1c304b;border:1px solid #344e70;border-radius:11px;padding:9px 12px;color-scheme:dark}
 .ly-shelf button{cursor:pointer;font-size:14px}
 .ly-shelf button:disabled{opacity:.55}
 .ly-shelf button.primary,.ly-shelf button:hover{background:#f1d298;color:#112138;border-color:transparent}
 .ly-shelf input:not([type=checkbox]),.ly-shelf select{display:block;width:100%;margin-top:5px}
 .ly-shelf label,.ly-shelf small,.ly-shelf p{display:block;color:#bbcde5;font-size:14px;margin:0}
 .ly-shelf article,.ly-shelf form,.ly-shelf .wk-form-section{display:grid;gap:10px;padding:14px;border-radius:15px;background:#172941}
 .ly-shelf article strong,.ly-shelf [role=status]{color:#f1d298}
 .ly-shelf .srow button{flex:1 1 auto}
 .ly-shelf .danger{color:#ffb9b5}
 @media(max-width:600px){#emby-wiki .wk-head:has(.ly-account){flex-wrap:wrap}.wk-head .ly-account{width:100%}#emby-wiki .wk-head .ly-account>*{width:auto;flex:1;justify-content:center}}

 .ly-shelf{width:min(560px,94vw);background:#0e192b;border-color:#30405a;max-height:90dvh;scrollbar-width:thin}
 .ly-shelf header{background:#0e192b;padding:18px 22px 16px}
 .ly-shelf header button,.ly-shelf .ly-settings{background:transparent;border:0;padding:6px;color:#bbcee6}
 .ly-shelf>div{padding:0 22px 22px;gap:16px}
 .ly-shelf .ly-id{background:linear-gradient(125deg,#203956,#192941 70%);border:1px solid #344967;border-radius:20px;padding:18px;gap:16px}
 .ly-shelf .ly-user{display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:12px;align-items:center}
 .ly-shelf .ly-user b{font-size:18px;line-height:1.4}
 .ly-shelf .ly-avatar{background:linear-gradient(145deg,#ffeac4,#cba669);color:#24344d;border-radius:50%;display:grid;place-items:center;font-size:20px;font-weight:650;width:46px;height:46px}
 .ly-shelf .ly-user small{color:#e9ca91;font-size:12px}
 .ly-shelf .ly-user small:empty{display:none}
 .ly-shelf .ly-figures{display:grid;grid-template-columns:repeat(3,1fr);border-block:1px solid #ffffff19;padding:14px 0}
 .ly-shelf .ly-figures button{display:grid;gap:3px;justify-items:center;background:none;border:0;border-radius:0;padding:0;color:#f6f8ff;font-size:21px;font-weight:650;font-variant-numeric:tabular-nums}
 .ly-shelf .ly-figures button+button{border-left:1px solid #ffffff20}
 .ly-shelf .ly-figures small{font-size:12px;font-weight:400}
 .ly-shelf .ly-id details{font-size:14px;color:#f1d298}
 .ly-shelf .ly-id details>*+*{margin-top:9px}
 .ly-shelf .ly-id details small,.ly-shelf .ly-id details strong{font-size:13px}
 .ly-shelf .ly-id>strong{font-size:13px;line-height:1.75}
 .ly-shelf .ly-tabs{display:grid;grid-template-columns:1.35fr repeat(4,1fr);gap:0;border-bottom:1px solid #2b3b55}
 .ly-shelf .ly-tabs button{background:transparent;color:#b3c4da;border:0;border-radius:0;padding:10px 0 12px;white-space:nowrap;border-bottom:2px solid transparent}
 .ly-shelf .ly-tabs button[aria-pressed=true]{border-color:#f2ce90;color:#f2ce90;font-weight:650}
 .ly-shelf .ly-filter select{width:auto;margin:0;font-size:14px;background:transparent;padding:6px 10px}
 .ly-shelf .ly-filter option{background:#192941}
 .ly-shelf .ly-empty{padding:22px 12px;text-align:center;line-height:1.9}
 .ly-shelf .ly-item .srow button:first-child{flex:1;text-align:left;border:none;font-size:16px;font-weight:600;background:none;color:#eff5ff;padding-left:0}
 .ly-shelf .ly-item .srow button:last-child{flex:none}
 .ly-shelf form,.ly-shelf .wk-form-section{gap:16px;padding:18px}
 .ly-shelf .wk-field{display:grid;gap:4px}
 .ly-shelf input,.ly-shelf select{min-height:44px}
 .ly-shelf input[type=checkbox]{min-height:0;accent-color:#dbbe8e}
 .ly-shelf .wk-form-section p:empty,.ly-shelf .wk-form-section div:empty{display:none}
 .ly-shelf [role=status]:not(:empty){font-size:14px}
 .ly-account button{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:210px}
 .ly-account{min-width:0}
 @media(max-width:480px){
 .ly-shelf header{padding:14px 14px 12px}.ly-shelf>div{padding:0 14px 18px;gap:12px}
 .ly-shelf .ly-id{padding:14px;gap:13px}.ly-shelf .ly-user{gap:9px;grid-template-columns:38px minmax(0,1fr) auto}
 .ly-shelf .ly-avatar{width:38px;height:38px;font-size:17px}.ly-shelf .ly-user b{font-size:16px}
 .ly-shelf .ly-settings{font-size:13px;padding:4px}.ly-shelf .ly-tabs button{font-size:13px}
 .ly-shelf form,.ly-shelf .wk-form-section{padding:14px}.ly-shelf .ly-id>strong{font-size:12px}
 }

 #emby-wiki .ly-titlebar{display:flex;align-items:center;gap:14px;justify-content:space-between}
 #emby-wiki .wk-head>div:first-child{min-width:0}
 #emby-wiki :is(.ly-rank-open,.hall-ask){background:linear-gradient(120deg,#f7d28b12,#e3bc6806);color:#f3d398;border:1px solid #b99a625c;border-radius:24px;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 13px;min-height:36px;font:600 14px/1.3 system-ui;letter-spacing:.08em;cursor:pointer;flex:none}
 #emby-wiki :is(.ly-rank-open,.hall-ask):hover{background:#f7d28b24}
 #emby-wiki .ly-rank-open:before{content:'';width:14px;height:14px;background:currentColor;clip-path:polygon(0 85%,31% 29%,42% 47%,66% 5%,100% 85%,85% 85%,65% 32%,50% 60%,64% 85%,49% 85%,31% 53%,15% 85%)}
 .ly-roll{padding:0;width:min(480px,94vw);max-width:100%;max-height:86dvh;border:1px solid #3a4c66;box-sizing:border-box;border-radius:24px;background:radial-gradient(ellipse at 85% -20%,#334b66,transparent 60%),#101d30;color:#ecf3fd;box-shadow:0 24px 80px #0007;overflow:auto;overscroll-behavior:contain;font:15px/1.5 system-ui}
 .ly-roll::backdrop{background:#020917b8;backdrop-filter:blur(6px)}
 html:has(.ly-roll[open]){overflow:hidden}
 .ly-roll .ly-inside{padding:20px 22px max(20px,env(safe-area-inset-bottom));display:grid;gap:16px;min-width:0}
 .ly-roll header,.ly-roll footer{display:flex;align-items:center;gap:10px;justify-content:space-between}
 .ly-roll header{touch-action:pan-x}
 .ly-roll h2{margin:0;letter-spacing:.12em;font:600 24px/1.5 'Songti SC','STSong',serif;color:#f5d9a3}
 .ly-roll button{border:0;background:transparent;color:#efcf95;padding:6px 0;font:inherit;cursor:pointer}
 .ly-roll .ly-close{width:36px;height:36px;background:#ffffff0c;border-radius:50%;color:#d5dfec;font:22px/1 system-ui}
 .ly-roll .ly-roll-list{max-height:45dvh;overflow:auto;overscroll-behavior:contain;min-width:0}
 .ly-roll .ly-seat{display:grid;grid-template-columns:26px minmax(0,1fr) auto;align-items:center;gap:10px;padding:14px 10px;border-bottom:1px solid #ffffff12}
 .ly-roll .ly-seat:first-child{border:1px solid #d4b5744d;border-radius:14px;background:linear-gradient(110deg,#dbb06920,#dbb06905);padding-block:19px}
 .ly-roll .ly-seat b{font-weight:550;overflow-wrap:anywhere}
 .ly-roll .ly-seat small{font-variant-numeric:tabular-nums;color:#95a8c2}
 .ly-roll .ly-seat:first-child small{color:#f7cf85;font-weight:700}
 .ly-roll .ly-seat span{font-size:13px;border:1px solid color-mix(in srgb,currentColor 32%,transparent);border-radius:20px;padding:3px 10px;white-space:nowrap}
 .ly-roll p,.ly-roll footer,.ly-roll summary{color:#b6c5da;font-size:13px;margin:0}
 .ly-roll summary{cursor:pointer;padding:4px 0}
 .ly-roll .ly-steps{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;padding:14px 0;font-size:14px}
 .ly-roll .ly-steps small{display:block;color:#aabbd2;margin-top:4px}
 .ly-roll footer{border-top:1px solid #ffffff15;padding-top:10px}
 @media(max-width:760px){
 #emby-wiki .wk-head:has(.ly-titlebar){flex-wrap:wrap}
 #emby-wiki .wk-head>div:first-child:has(.ly-titlebar){width:100%;flex:1 0 100%}
 #emby-wiki .ly-titlebar{align-items:flex-start}
 .ly-roll{margin:auto 0 0;width:100%;border-radius:24px 24px 0 0;border-bottom:none}
 .ly-roll .ly-inside{padding:10px 16px max(20px,env(safe-area-inset-bottom));gap:12px}
 .ly-roll header{padding-top:14px;position:relative}
 .ly-roll header:before{content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);width:38px;height:4px;border-radius:8px;background:#9fb1c559}
 }
 @media(prefers-reduced-motion:no-preference){.ly-roll[open]{animation:lyRise .2s ease-out}@keyframes lyRise{from{opacity:0;transform:translateY(25px)}}}
 .ly-shelf .ly-visibility{display:flex;gap:8px;align-items:center;color:#eff5ff;cursor:pointer}
 .ly-shelf .ly-visibility input{width:17px;height:17px;margin:0}
 .ly-shelf .ly-id details summary{scroll-margin-top:80px}
 .ly-shelf .ly-id progress{appearance:none;height:6px;border:0;border-radius:8px;background:#39485d;overflow:hidden}
 .ly-shelf progress::-webkit-progress-bar{background:#39485d}
 .ly-shelf progress::-webkit-progress-value{background:linear-gradient(90deg,#ad8651,#ffe0a4);border-radius:8px}
 #emby-wiki .wk-head .ly-account button.ly-member{
  --tone:#a9d9e7;box-sizing:border-box;position:relative;display:flex;align-items:center;justify-content:flex-start;
  border:1px solid color-mix(in srgb,var(--tone) 37%,#192a40);border-radius:14px;
  background:radial-gradient(ellipse at 12% 110%,color-mix(in srgb,var(--tone) 13%,transparent),transparent 70%),linear-gradient(115deg,#213651,#121f33);
  box-shadow:inset 0 1px 0 #ffffff0b;min-height:58px;min-width:0;width:188px;gap:10px;padding:8px 12px;
  text-align:left;color:#f3f6ff!important;transition:border-color .2s
 }
 #emby-wiki .ly-account button.ly-member:hover{border-color:var(--tone)}
 .ly-member .ly-seal{position:relative;isolation:isolate;flex:none;display:block;width:35px;height:35px;border-radius:50%;border:1px solid var(--tone);background:linear-gradient(160deg,#121b2d,#243955);box-shadow:0 0 0 3px #ffffff08;overflow:hidden}
 .ly-member .ly-seal:not([data-pic]:not([data-pic="0"])):before,.ly-member .ly-seal:not([data-pic]:not([data-pic="0"])):after{content:"";position:absolute}
 .ly-member .ly-seal:before{width:10px;height:10px;top:5px;right:6px;background:var(--tone);border-radius:50%;box-shadow:0 0 10px var(--tone)}
 .ly-member .ly-seal:after{inset:0;background:linear-gradient(155deg,var(--tone) 45%,#354357 46% 60%,var(--tone) 61% 65%,#203149 66%);clip-path:polygon(0 74%,16% 54%,23% 58%,40% 29%,62% 65%,72% 54%,100% 80%,100% 100%,0 100%)}
 .ly-member .ly-nameplate{display:grid;gap:3px;min-width:0;line-height:1.28}
 .ly-member .ly-public-name{font-size:15px;font-weight:650;letter-spacing:.03em;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
 .ly-member .ly-realm{display:flex;align-items:center;gap:5px;color:var(--tone);font-size:11px;font-weight:550;letter-spacing:.1em}
 .ly-member .ly-realm:before{content:'';width:5px;height:5px;transform:rotate(45deg);background:currentColor}
 .ly-member .ly-realm:after{content:'';width:18px;height:1px;background:linear-gradient(90deg,currentColor,transparent);opacity:.65}
 .ly-member .ly-caret{margin-left:auto;width:6px;height:6px;border:solid var(--tone);border-width:1px 1px 0 0;transform:rotate(45deg);opacity:.75;flex:none}
 .ly-member .ly-unread{position:absolute;top:3px;right:4px;background:#ffdfac;color:#2a2030;font:600 10px/15px system-ui;min-width:15px;border-radius:10px;text-align:center}
 #emby-wiki .ly-account button.ly-ascended{background:radial-gradient(ellipse at 15% 0%,#ffdb8930,transparent 70%),linear-gradient(120deg,#282d3b,#111c31);border-color:#bfa16c99;box-shadow:inset 0 1px 0 #fce4ae26}
 .ly-ascended .ly-seal{box-shadow:0 0 0 2px #172033,0 0 0 3px #dcba786b,0 0 14px #edc47730}
 .ly-ascended .ly-public-name{color:#fff2d9}
 @media(max-width:760px){
 #emby-wiki .wk-head .ly-account{width:100%;display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}
 #emby-wiki .wk-head .ly-account button.ly-member,#emby-wiki .wk-head .ly-account .wk-button{width:100%;max-width:none;min-width:0}
 #emby-wiki .wk-head .ly-account button.ly-member{padding:8px 10px;gap:9px}
 }
 @media(max-width:370px){.ly-member .ly-seal{width:29px;height:29px}.ly-member .ly-caret{display:none}.ly-member .ly-public-name{font-size:14px}#emby-wiki .wk-head .ly-account .wk-button{padding-inline:7px}}
 .ly-roll{background:#071b20;border:1px solid #8baea753;scrollbar-width:thin}
 .ly-roll .ly-inside{display:flex;flex-direction:column;gap:14px;padding:0 18px max(16px,env(safe-area-inset-bottom));background:linear-gradient(#061217,#102b2d 44%,#091b21)}
 .ly-roll header{position:relative;isolation:isolate;margin:0 -18px -14px;box-sizing:border-box;padding:18px 22px 26px;min-height:125px;width:calc(100% + 36px);aspect-ratio:2.9;background:linear-gradient(0deg,#102b2d 0%,transparent 32%),linear-gradient(90deg,#04111866,transparent 65%),url('./assets/wiki/immortal-mist.webp') center top/cover no-repeat}
 .ly-roll header h2{color:#fff0c8;text-shadow:0 2px 12px #021d1f;font-size:clamp(24px,7.5vw,32px);letter-spacing:.13em}
 .ly-roll header h2:after{content:"";display:block;width:72%;height:1px;background:linear-gradient(90deg,#e8bf70,transparent);margin-top:6px}
 .ly-roll header .ly-close{position:absolute;top:9px;right:8px;width:30px;height:30px;line-height:1;padding:0;background:#071e24c9;color:#f4e6c8;border:1px solid #fed89238}
 .ly-roll .ly-seat{padding:15px 12px;grid-template-columns:28px minmax(0,1fr) auto}
 .ly-roll .ly-seat:first-child{background:linear-gradient(110deg,#96743838,#153132 85%);border-color:#b99b5c80}
 .ly-roll .ly-seat:nth-child(-n+3) small{font:600 18px Georgia,serif;text-align:center;color:#ffd792}
 .ly-roll .ly-seat:nth-child(2) small{color:#c8dfec}
 .ly-roll .ly-seat:nth-child(3) small{color:#dbab8e}
 .ly-roll .ly-seat b{color:#f2f8f7;font-size:16px}
 .ly-roll .ly-seat span{background:#02191e55}
 .ly-roll [hidden]{display:none!important}
 .ly-roll details{padding-block:2px}
 .ly-roll summary,.ly-roll p,.ly-roll footer{color:#b7cfce}
 .ly-roll footer{padding-top:8px}
 @media(max-width:760px){.ly-roll header:before{top:7px;background:#b6d7ce77}}
 @media(max-width:360px){.ly-roll header .ly-close{top:6px;right:6px}}
 .ly-roll .ly-seat .ly-identity{display:flex;align-items:center;flex-wrap:wrap;min-width:0;gap:5px 7px}
 .ly-roll .ly-seat .ly-origin{display:inline-block;white-space:nowrap;border:1px solid #8bbdbb55;background:#78c7ba0c;border-radius:5px;padding:2px 5px;color:#a4d2ca;font:500 11px/1.3 system-ui;letter-spacing:.04em}
 .ly-roll .ly-seat .ly-guild{border-color:#f1cf854f;color:#f5d99d;background:#ffdc8912}
 .ly-roll footer .ly-legend{font-size:12px;line-height:1.6;color:#afc8c6}
 .ly-roll footer .ly-roll-link{flex:none}
 .ly-shelf .ly-id{
  background:linear-gradient(100deg,#0c212bee,#102934aa),url('./assets/wiki/immortal-mist.webp') center 65%/cover,#102934;
  border-color:#426063;gap:12px
 }
 .ly-shelf .ly-avatar{border:2px solid #152c36;box-shadow:0 0 0 1px #d9bd86}
 .ly-shelf .ly-figures{padding:9px 0}
 .ly-shelf .ly-figures button:is(:hover,[aria-pressed=true]){background:none;color:#ffdc99}
 .ly-shelf .ly-figures button[aria-pressed=true] small{color:inherit}
 .ly-shelf .ly-id>strong{font-size:12px;color:#f5dba9;line-height:1.55}
 .ly-shelf .ly-privacy{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap}
 .ly-shelf .ly-privacy>*{font-size:12px}
 .ly-shelf .ly-tabs{grid-template-columns:repeat(6,minmax(0,1fr));position:sticky;top:68px;background:#0e192b;z-index:1}
 .ly-shelf header{z-index:2}
 .ly-shelf .ly-tabs button:hover{background:#192941;color:#ffdfaa}
 .ly-shelf .ly-tools{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center}
 .ly-shelf .ly-tools :is(input[type=search],select){margin:0;padding:8px 10px;background:#112139}
 .ly-shelf .ly-tools select{font-size:14px}
 .ly-shelf .ly-tools small{font-size:12px}
 .ly-shelf .ly-results{display:grid;gap:10px}
 .ly-shelf .ly-item{background:#15253b;border:1px solid #293e57;gap:7px;padding:12px 14px}
 .ly-shelf .ly-item .srow{flex-wrap:nowrap}
 .ly-shelf .ly-item .srow button{flex:none;padding:6px 9px;min-height:38px}
 .ly-shelf .ly-item .srow button:first-child{flex:1;color:#edf6ff}
 .ly-shelf .ly-item .ly-star{font-size:19px;color:#bed1e7}
 .ly-shelf .ly-item .ly-star[aria-pressed=true]{color:#ffda94;background:#373439;border-color:#79654d}
 .ly-shelf .ly-item .ly-star:hover{color:#ffda94;background:#293d59}
 .ly-shelf .ly-item small{font-size:13px}
 .ly-shelf .ly-item strong{font-size:13px}
 .ly-shelf .ly-empty{display:grid;gap:12px;justify-items:center}
 .ly-shelf .ly-tools input,.ly-shelf .ly-item button{scroll-margin-top:130px}
 @media(max-width:480px){.ly-shelf .ly-tabs{top:59px}.ly-shelf .ly-item{padding:10px}.ly-shelf .ly-tools select{padding-inline:5px}}
 .ly-shelf .ly-id{--hue:#ebcc94;background:linear-gradient(155deg,#102434ed,#0e1a29f7 68%),url('./assets/wiki/immortal-mist.webp') center/cover;border:1px solid #344858;gap:14px}
 .ly-shelf .ly-user{grid-template-columns:68px minmax(0,1fr) auto;gap:12px}
 .ly-shelf .ly-user b{display:block;color:#f8deb0;font-size:21px;letter-spacing:.04em}
 .ly-shelf .ly-user small{color:#b6c6d5;font-size:12px}
 .ly-shelf .ly-user .dao-realm{font-size:14px;font-weight:600;color:var(--hue)}
 .ly-shelf .dao-who{display:flex;gap:3px 7px;align-items:center;flex-wrap:wrap}
 .ly-shelf .dao-who em{font:11px/1.7 system-ui;border:1px solid #d7e6fc25;border-radius:20px;background:#c8d4e018;color:#e2ebf6;padding:0 6px}
 .ly-shelf .ly-avatar{position:relative;overflow:hidden;width:68px;height:68px;border:2px solid #182532;box-shadow:0 0 0 1px var(--hue);background:radial-gradient(circle at 63% 35%,#fff5cc 0 13%,var(--hue) 14% 16%,transparent 17%),linear-gradient(150deg,#0c2737,#618d91 58%,#ddd3ae)}
 .ly-shelf .ly-avatar[data-pic="0"]:before,.ly-shelf .ly-avatar[data-pic="0"]:after{content:'';position:absolute;inset:0;background:linear-gradient(125deg,#17354a 35%,#8fbeb8 36%,#21425a 72%);clip-path:polygon(0 67%,22% 41%,34% 49%,41% 31%,57% 62%,67% 55%,82% 70%,100% 45%,100% 100%,0 100%)}
 .ly-shelf .ly-avatar:after{background:linear-gradient(165deg,#2f696d 64%,#d6c696 65%,#0a1d2b 67%);clip-path:polygon(0 48%,22% 65%,46% 76%,60% 68%,84% 50%,100% 41%,100% 100%,0 100%)}
 .ly-shelf .dao-body{display:grid;gap:12px}
 .ly-shelf .dao-body .ly-figures{border-bottom:0;padding:12px 0 0}
 .ly-shelf .dao-body .ly-figures button{color:#f5d8a3}
 .ly-shelf .dao-body .ly-figures small{font-size:12px}
 .ly-shelf .dao-line,.ly-shelf .dao-practice{display:flex;align-items:center;justify-content:space-between;gap:6px;color:#f4d197;font-size:13px;flex-wrap:wrap}
 .ly-shelf .dao-meter progress{display:block;width:100%;margin:7px 0 0}
 .ly-shelf .dao-meter small,.ly-shelf .dao-explain small,.ly-shelf .dao-badges small,.ly-shelf .dao-practice small{font-size:12px}
 .ly-shelf .dao-badges{display:grid;gap:7px;font-size:13px}
 .ly-shelf .dao-medals{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
 .ly-shelf .dao-medals button{display:grid;justify-items:center;gap:6px;padding:11px 0 8px;font-size:12px;color:#adbed0;background:#1b2c3d;border:1px solid transparent}
 .ly-shelf .dao-medals button.earned{color:#f6d393;background:linear-gradient(150deg,#334149,#203140);border-color:#bb965735}
 .ly-shelf .dao-medals button:is([aria-pressed=true],:hover){border-color:#e2c38d}
 .ly-shelf .dao-medals svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
 .ly-shelf .dao-practice{border-block:1px solid #ffffff18;padding:10px 0 5px}
 .ly-shelf .dao-practice .srow{flex-basis:100%}
 .ly-shelf .dao-practice button.dao-sign{color:#ffe1aa;border-color:#c9a96777;background:#c9a96712}
 .ly-shelf .srow button.dao-link{background:none;border:0;flex:none;padding:5px 0;color:#efd19c;font-size:13px}
 .ly-shelf .dao-compact .dao-body{display:none}
 .ly-shelf .dao-compact .ly-avatar{width:44px;height:44px}
 .ly-shelf .dao-compact .ly-user{grid-template-columns:44px minmax(0,1fr) auto}
 .ly-shelf .dao-compact .ly-user b{font-size:16px}
 .ly-shelf button.dao-fold{padding:5px 0;background:none;color:#dbc89f;border:none;font-size:13px}
 @media(max-width:370px){
  .ly-shelf .ly-avatar{width:49px;height:49px}
  .ly-shelf .ly-user{grid-template-columns:49px minmax(0,1fr) auto;gap:8px}
  .ly-shelf .ly-user b{font-size:18px}
  .ly-shelf .dao-medals{gap:4px}
  .ly-shelf .dao-medals button{font-size:11px}
  .ly-shelf .ly-id{padding:11px}
 }
 .ly-roll .periods,.ly-shelf .periods{display:flex;gap:4px;padding:4px;border-radius:13px;background:#050d1699;border:1px solid #aecac529;position:relative}
 .ly-roll .periods button,.ly-shelf .periods button{flex:1;color:#afc5ce;min-height:36px;border:0;background:none;border-radius:9px;font-size:14px}
 .ly-roll .periods button[aria-pressed=true],.ly-shelf .periods button[aria-pressed=true]{background:linear-gradient(115deg,#365453,#203d43);color:#fbdba6;box-shadow:0 1px 4px #0004}
 .ly-shelf button.ly-avatar{padding:0;border-radius:50%;position:relative}
 .ly-shelf .ly-avatar[data-pic]:not([data-pic="0"]),#emby-wiki .ly-member .ly-seal[data-pic]:not([data-pic="0"]){background:var(--pos) / 200% 200% no-repeat url('./assets/wiki/portraits.webp'),#20334b}
 .ly-shelf .ly-avatar[data-pic]:not([data-pic="0"])::before,.ly-shelf .ly-avatar[data-pic]:not([data-pic="0"])::after,#emby-wiki .ly-seal[data-pic]:not([data-pic="0"])::before,#emby-wiki .ly-seal[data-pic]:not([data-pic="0"])::after{content:none;display:none}
 .ly-shelf .topic-photo{display:block;width:100%;height:auto;border-radius:16px}
 .ly-shelf .topic-picture summary{cursor:pointer;color:#a9e7da;padding:8px 0;font-size:14px}
 .ly-shelf .hall-fields input[type=file]{font-size:13px;padding:8px}
 .ly-shelf .hall-fields input::file-selector-button{border:0;border-radius:18px;background:#bde4dc;color:#11273a;padding:8px 12px;margin-right:9px}
 .ly-shelf .portrait-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
 .ly-shelf .portrait-grid button{display:grid;justify-items:center;gap:8px;background:#172941;border:1px solid #384959;padding:12px 3px}
 .ly-shelf .portrait-grid button[aria-pressed=true]{border-color:#daba80;color:#ffdf9c;background:#293545}
 .ly-shelf .portrait-grid .ly-avatar{width:min(24vw,104px);height:min(24vw,104px)}
 .ly-shelf .portrait-grid button:last-child{grid-column:1/-1;display:flex;justify-content:center;align-items:center}
 .ly-shelf .portrait-grid button:last-child .ly-avatar{width:38px;height:38px}
 .ly-shelf .journey-extra{display:grid;gap:10px}
 .ly-shelf .journey-extra small{font-size:12px;line-height:1.7}
 .ly-shelf .journey-extra summary{cursor:pointer}
 .ly-shelf .journey-extra button{font-size:13px;background:transparent;color:#eed39f;border-color:#dabc8244}
 .ly-shelf .report-chart{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px;align-items:end}
 .ly-shelf .report-chart button{display:grid;justify-items:center;gap:7px;padding:2px 0;background:none;border:0;color:#bdccdf;font-size:11px}
 .ly-shelf .report-chart button[aria-pressed=true]{color:#ffe0a8;background:#ffffff0d}
 .ly-shelf .report-chart i{display:block;width:64%;border-radius:4px;background:linear-gradient(#a4dbcf,#397e85)}
 .ly-shelf .report-chart button[aria-pressed=true] i{background:#efca88}
 .ly-shelf .report-total{color:#f5d298;font-size:27px;font-weight:600}
 .ly-shelf .rise-notice{color:var(--hue);text-align:center;font:600 16px/1.8 'Songti SC',serif;letter-spacing:.13em}
 @media(prefers-reduced-motion:no-preference){
 .ly-shelf .rising .ly-avatar{animation:ly-aura 1.8s ease-out}
 .ly-shelf .rise-notice{animation:ly-appear .8s ease-out}
 @keyframes ly-aura{0%{box-shadow:0 0 0 1px var(--hue)}30%{box-shadow:0 0 18px var(--hue),0 0 0 5px #ffe6ab80}100%{box-shadow:0 0 0 1px var(--hue),0 0 0 20px #ffe6ab00}}
 @keyframes ly-appear{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
 }
 .ly-shelf .proof-form [hidden],.ly-shelf .proof-form small:empty{display:none!important}
 .ly-shelf .proof-form{gap:13px;line-height:1.65}
 .ly-shelf .proof-form button{min-height:44px}
 .ly-shelf .proof-form>img{display:block;width:100%;max-height:34dvh;object-fit:contain;background:#091525;border-radius:10px}
 .ly-shelf .proof-form .proof-pick{border:1px dashed #9ab6ce99;color:#ffe1a9;background:#122338;padding:15px}
 .ly-shelf .proof-form>small:last-child{font-size:12px;color:#b4c6d8}
 .ly-shelf .proof-frame{max-height:52dvh;overflow:auto;background:#081422;overscroll-behavior:contain;border-radius:10px}
 .ly-shelf .proof-frame img{display:block;width:100%;height:auto}
 .ly-shelf .proof-frame.expanded img{width:auto;max-width:none;min-width:100%}
 #emby-wiki .ly-titlebar{flex-wrap:wrap;gap:8px}
 #emby-wiki .hall-links{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
 #emby-wiki .hall-links button{font-size:13px;padding:0 10px;min-height:36px}
 #emby-wiki .hall-links .hall-ask{background:#122f37;color:#a9e5dc;border-color:#41716f}
 #emby-wiki .hall-links .hall-ask:before{display:none}
 @media(max-width:390px){#emby-wiki .hall-links button{padding:0 7px;font-size:12px}#emby-wiki .hall-links button:before{display:none}}
 .hall-entries{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:12px 0}
 .hall-entries button{font:600 15px/1.6 system-ui;color:#b4f0e0;background:linear-gradient(125deg,#153940,#112534);border:1px solid #345b60;border-radius:14px;cursor:pointer;text-align:left;padding:11px 14px;overflow-wrap:anywhere}
 .hall-entries button+button{color:#ffda9e;border-color:#635439;background:linear-gradient(125deg,#302d2a,#192438)}
 .hall-entries button small{display:block;font:12px/1.6 system-ui;color:#c2cfde}
 .hall-entries button:hover{border-color:currentColor}
 .ly-shelf .hall,.ly-shelf .hall-fields,.ly-shelf .pulse-results{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
 .ly-shelf .hall .hall-card,.ly-shelf .hall-editor{border-radius:15px;background:#16273b;border:1px solid #30445f;padding:14px}
 .ly-shelf .hall-editor summary{color:#f1d29c;cursor:pointer;font-weight:600}
 .ly-shelf .hall-fields{padding-top:12px}
 .ly-shelf .hall-fields textarea{display:block;width:100%;padding:12px;font:16px/1.6 system-ui;color:#edf4fe;background:#0c1b2d;border:1px solid #445975;border-radius:10px;resize:vertical}
 .ly-shelf .hall-fields input[hidden],.ly-shelf .hall [hidden]{display:none!important}
 .ly-shelf .hall .hall-card p{white-space:pre-wrap;font-size:16px;color:#f1f5fd;line-height:1.65}
 .ly-shelf .hall small{font-size:13px;line-height:1.65}
 .ly-shelf .hall .featured,.ly-shelf .pulse-card{background:linear-gradient(120deg,#16383f,#14273b);border:1px solid #37615e}
 .ly-shelf .hall .featured strong,.ly-shelf .pulse-card strong{color:#a6e8d3}
 .ly-shelf .hall .hall-link{flex:none;background:transparent;color:#acd8df;border:0;font-size:14px;padding:7px}
 .ly-shelf .hall-chips{display:flex;flex-wrap:wrap;gap:6px}
 .ly-shelf .hall-chips button{padding:8px 11px}
 .ly-shelf .hall-chips button[aria-pressed=true]{background:#9ce5d4;color:#0a2930;border-color:#9ce5d4}
 .ly-shelf .pulse-bar{display:grid;grid-template-columns:4.5em minmax(0,1fr) auto;align-items:center;gap:10px}
 .ly-shelf .pulse-bar progress{accent-color:#95dfcc;height:9px;width:100%}
 #emby-wiki .hall-links .mini-submit{display:inline-flex;align-items:center;justify-content:center;min-height:36px;font:600 13px system-ui;padding:0 10px;color:#d6e5f5;text-decoration:none;border-radius:22px;border:1px solid #47617a;background:#17283b;white-space:nowrap}
 #emby-wiki .hall-links .mini-submit:hover{color:#ffe5ad;border-color:#cfa85b}
 #emby-wiki .ly-account .forum-open{display:flex;align-items:center;gap:9px;justify-content:center;cursor:pointer}
 #emby-wiki .forum-open:before{content:'';width:16px;height:16px;background:currentColor;clip-path:polygon(5% 10%,95% 10%,95% 73%,54% 73%,27% 95%,27% 73%,5% 73%,5% 10%,16% 20%,16% 62%,38% 62%,38% 74%,51% 62%,84% 62%,84% 20%,16% 20%)}
 @media(max-width:630px){#emby-wiki .ly-titlebar .hall-links{width:100%;margin:3px 0 5px;gap:7px}#emby-wiki .hall-links>*{flex:1 1 auto}#emby-wiki .hall-links .mini-submit{font-size:12px;padding:0 5px}#emby-wiki .wk-head #wiki-tagline{display:none}}
 .ly-shelf .hall .sect-hero{display:grid;gap:8px;position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(90deg,#081922f5 0%,#0c2029cc 56%,#0b212953),url('./assets/wiki/immortal-mist.webp') center 42%/cover,#102934;border:1px solid #53716b75;border-radius:19px;padding:20px 17px}
 .ly-shelf .sect-hero:after{content:'';position:absolute;right:-24px;top:-42px;z-index:-1;width:146px;height:146px;border-radius:50%;box-shadow:inset 0 0 0 1px #ffeab540,inset 0 0 0 7px #ffe7a610,inset 0 0 0 8px #ffdd9840}
 .ly-shelf .sect-hero h3{font:600 24px/1.3 'Songti SC',serif;color:#ffe2ad;letter-spacing:.04em;margin:0}
 .ly-shelf .sect-hero small{color:#d2e0e3}
 .ly-shelf .sect-hero .eyeline{color:#a6e3cc;font-size:12px;letter-spacing:.15em}
 .ly-shelf .sect-hero .srow{margin-top:5px;justify-content:flex-start}
 .ly-shelf .sect-hero .srow button{flex:none;background:#102730e0;border:1px solid #8ebbae70;color:#d9eee9;border-radius:22px;padding:7px 14px;font-size:13px}
 .ly-shelf .sect-hero .srow button:first-child{color:#15272b;background:#eed4a0}
 .ly-shelf .hall .hall-card h3{margin:0;color:#eff6ff;font-size:18px;line-height:1.55}
 .ly-shelf .hall .hall-card .post-snippet{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;color:#bdcede;font-size:14px}
 .ly-shelf .hall .hall-card .srow button{padding:8px;font-size:13px}
 .ly-shelf .hall .hall-card .srow:last-child{padding-top:9px;border-top:1px solid #ffffff12}
 .ly-shelf .hall .top-post{border-color:#d0b47180;background:linear-gradient(130deg,#303036,#172337)}
 .ly-shelf .hall .hall-chips button{font-size:13px;padding:7px 10px}
 .ly-shelf .hall .hall-chips button[aria-pressed=true]{background:#9de3d2;color:#102633}
 .ly-shelf .hall .periods button{padding-inline:3px;font-size:13px}
 .ly-shelf .hall .hall-editor{background:linear-gradient(100deg,#213646,#142b39);border-color:#44636b}
 .ly-shelf .proof-form textarea{width:100%;background:#0f2034;border:1px solid #425972;color:#f0f6ff;padding:12px;font:16px/1.5 system-ui;border-radius:12px;resize:vertical}
 .ly-shelf .proof-form .reason{white-space:pre-wrap}
 `;controls.className='ly-account';document.head.append(css);
 hint.setAttribute('role','status');heading.id='ly-shelf-title';mine.setAttribute('aria-labelledby',heading.id);
 top.append(heading,action('关闭 ×',()=>mine.close()));mine.append(top,hint,pane);document.body.append(mine);
 const stages=['未标记','正在使用','曾经使用','准备入手','已经弃用'];
 const row=(...nodes)=>{const e=el('div',undefined,'srow');e.append(...nodes);return e};
 const note=v=>el('small',v);
 // Store only the public registration classification. Legacy records had
 // raw registration text or an empty field, never infer a transition from it.
 const accessClasses=['开放注册','限时开放','关闭注册','邀请制','待核实'];
 const stamp=x=>JSON.stringify([x.updatedAt||'',x.state||'',accessClasses.includes(x.signup)?'reg:'+x.signup:'',x.statsDate||'']).slice(0,600);
 function watchChanged(saved,x){
  try{
   const a=JSON.parse(saved),next=JSON.parse(stamp(x));
   if(Array.isArray(a)&&a.length===4){
    if(!String(a[2]).startsWith('reg:'))a[2]=next[2];
    return JSON.stringify(a)!==JSON.stringify(next);
   }
  }catch{}
  return saved!==stamp(x);
 }
 function openedSince(saved,x){
  if(x.state!=='正常运营'||!['开放注册','限时开放'].includes(x.signup))return false;
  try{return ['reg:关闭注册','reg:邀请制'].includes(JSON.parse(saved)[2])}catch{return false}
 }
 const days=d=>d?Math.round((Date.parse(d)-Date.parse(new Date(Date.now()+28800000).toISOString().slice(0,10)))/86400000):Infinity;
 const dueText=d=>days(d)<0?'已到期':days(d)===0?'今天到期':days(d)+' 天后到期';
 let shelf=new Map(),account='',ready=false,epoch=0,viewId=0,busy=false,tab='全部',updates=new Map(),timer,authDirty=false;
 let identityName='',myLevel='',mailTotal=0;
 let portrait=0,portraitSeq=0,pendingRise=0;
 const portraitNames=['山月','青霄','霜华','松鹤','红枫'];
 function decorate(node,value){
  node.dataset.pic=String(value);
  node.style.setProperty('--pos',['center','left top','right top','left bottom','right bottom'][value]);
 }
 function applyPortrait(n){
  if(!Number.isInteger(n)||n<0||n>4)return;
  portrait=n;
  for(const node of document.querySelectorAll('.ly-member .ly-seal,.ly-user .ly-avatar'))decorate(node,n);
 }
 async function journey(op,k=''){
  const t=token();if(!t||account!==t)throw Error('请登录');
  const res=await fetch(ROOT+'/rest/v1/rpc/wiki_journey',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({op,k}),cache:'no-store',signal:AbortSignal.timeout(12000)});
  const data=await res.json();if(!res.ok||token()!==t)throw Error('同步失败');return data;
 }
 function showRise(){
  const host=pane.querySelector('.ly-id:not(.dao-compact)');
  if(!pendingRise||!mine.open||!host||host.querySelector('.rise-notice'))return;
  const notice=el('div','破境 · '+seatNames[pendingRise-1]+'期','rise-notice');
  notice.setAttribute('role','status');host.classList.add('rising');host.prepend(notice);pendingRise=0;
  setTimeout(()=>{notice.remove();host.classList.remove('rising')},4500);
 }
 function syncJourney(){
  const id=epoch,seq=portraitSeq;
  journey('state').then(data=>{
   if(epoch!==id)return;
   if(seq===portraitSeq)applyPortrait(data.portrait);
   if(data.ascend){pendingRise=data.level;showRise()}
  }).catch(()=>{});
 }
 function portraits(){
  pageTitle('选择头像');
  const grid=el('div',undefined,'portrait-grid');
  pane.append(action('‹ 返回洞府',home,'ly-settings'),note('头像随账号同步，显示在首页登录入口和个人洞府。'),grid);
  for(const n of [1,2,3,4,0]){
   const face=el('span',undefined,'ly-avatar');decorate(face,n);
   const b=guardButton('',async id=>{
    const owner=epoch;portraitSeq++;
    for(const c of grid.children)c.disabled=true;
    try{
     const data=await journey('portrait',String(n));
     if(owner!==epoch)return;
     applyPortrait(data.portrait);
     if(id===viewId){home();hint.textContent='头像已更新'}
    }finally{for(const c of grid.children)c.disabled=false}
   });
   b.setAttribute('aria-pressed',String(n===portrait));b.append(face,el('span',portraitNames[n]));grid.append(b);
  }
 }
 function secrets(host,m,d){
  const items=[
   [d.days>=7,'朝夕不辍','累计修炼 7 天','多来洞府修炼几日'],
   [m.reviews>=1&&m.threads>=1,'知行合一','发表评价并参与他人讨论','写下体验，再去听听其他人的想法'],
   [m.threads>=8,'八方论道','参与 8 条有效讨论','与更多人讨论不同的原评'],
   [m.reviews>=12,'十二洞天','评价 12 个不同的服','记录更多不同服务器的体验']
  ];
  const panel=el('details');panel.append(el('summary','隐藏成就 · '+items.filter(r=>r[0]).length+' / '+items.length));
  for(const [ok,name,rule,clue] of items)panel.append(note(ok?'◆ '+name+' · '+rule:'◇ 未解锁 · '+clue));
  host.replaceChildren(panel,action('年度修行报告 ›',()=>annual()));
 }
 async function annual(previous=false){
  pageTitle('年度修行报告');
  const id=viewId,tabs=el('div',undefined,'periods'),content=el('article');
  for(const [v,title] of [[false,'今年'],[true,'去年']]){
   const b=action(title,()=>annual(v),'');b.setAttribute('aria-pressed',String(previous===v));tabs.append(b);
  }
  pane.append(action('‹ 返回洞府',home,'ly-settings'),tabs,content);content.append(note('正在统计…'));
  try{
   const data=await journey('annual',previous?'previous':'current');if(viewId!==id)return;
   const months=Array.from({length:12},(_,i)=>data.months.find(v=>v.mo===i+1)||{mo:i+1,points:0,reviews:0,threads:0});
   const total=key=>months.reduce((n,m)=>n+(m[key]||0),0),peak=months.reduce((a,b)=>a.points>=b.points?a:b);
   content.replaceChildren(note(data.year+' 年 · 仅自己可见'),el('div',total('points')+' 修为','report-total'),note('公开评价 '+total('reviews')+' 份 · 有效讨论 '+total('threads')+' 条 · 采纳 '+total('answers')+' 次'));
   if(!previous&&shelf.size){
    const items=[...shelf.values()],costs=items.filter(x=>x.cost!=null);
    const spending=costs.reduce((v,x)=>v+Math.round(Number(x.cost)*100),0)/100;
    const snapshot=el('details',undefined,'lx-feed');
    snapshot.append(el('summary','当前服库 · 在用 '+items.filter(x=>x.stage===1).length+' 台 · 收藏 '+items.filter(x=>x.star).length+' 台'),
     note(costs.length?'账本累计 ¥'+spending.toFixed(2)+' · '+costs.length+' 台有支出记录':'还没有填写支出记录'),
     note('账本只记录累计金额，无法按年份拆分。'));
    content.append(snapshot);
   }
   if(peak.points){
    const chart=el('div',undefined,'report-chart'),caption=note('');
    caption.setAttribute('aria-live','polite');
    function focus(m){
     for(const b of chart.children)b.setAttribute('aria-pressed',String(Number(b.dataset.mo)===m.mo));
     caption.textContent=m.mo+' 月 · '+m.points+' 修为 · '+m.reviews+' 份评价 · '+m.threads+' 条讨论 · '+(m.answers||0)+' 次采纳';
    }
    for(const m of months){
     const bar=el('i'),b=action('',()=>focus(m),'');b.dataset.mo=m.mo;
     bar.style.height=Math.max(3,92*m.points/peak.points)+'px';if(!m.points)bar.style.opacity='.35';
     b.setAttribute('aria-label',m.mo+' 月 '+m.points+' 修为');b.append(bar,el('span',m.mo));chart.append(b);
    }
    focus(peak);
    content.append(el('strong','活跃 '+data.months.length+' 个月 · '+peak.mo+' 月贡献最高'),chart,caption);
   }else content.append(note('这一年还没有计分记录。'));
   content.append(note('按北京时间统计当前公开贡献。每个服的评价记 3 分，每条原评的首次有效讨论记 1 分，按首次发表时间归档。悬赏回答按采纳时间记 2 分。'),note(discussionRule));
  }catch{if(id===viewId)content.replaceChildren(action('读取失败，重试',()=>annual(previous)))}
 }
 function refreshName(){
  const id=epoch;
  if(account)getMerit().then(m=>{if(id===epoch){myLevel=rankOf(m).label;badge()}}).catch(()=>{});
  if(account)profile().then(d=>{if(id!==epoch)return;identityName=d.name;badge()}).catch(()=>{});
 }
 window.addEventListener('wiki-renamed',()=>{refreshName();displayRoll();authDirty=true});
 function badge(){
  const count=mailTotal+[...shelf.values()].filter(v=>days(v.due)<=14||updates.has(v.k)).length;
  const shortcut=document.querySelector('.ly-shortcut[data-home=mine]');if(shortcut)shortcut.classList.toggle('lx-unread',!!account&&count>0);
  entry.textContent=(account&&identityName?identityName:tr('个人中心','My Wiki'))+(account&&count?' · '+count:'');
  const signed=Boolean(account&&identityName&&myLevel);
  entry.classList.toggle('ly-member',signed);
  entry.classList.toggle('ly-ascended',signed&&myLevel===seatNames[4]+'期');
  if(signed){
   const index=seatNames.findIndex(n=>n+'期'===myLevel);
   paintRealm(entry,identityName,index);
   if(count)entry.append(el('span',String(count),'ly-unread'));
  }
  entry.setAttribute('aria-label',tr('个人中心','My Wiki'));entry.title=identityName||entry.textContent;
 }
 async function rest(path,method='GET',data){
  const t=token();if(!t||account!==t)throw Error('登录已过期');
  const res=await fetch(ROOT+'/rest/v1/'+path,{method,cache:'no-store',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(15000)});
  if(!res.ok||t!==token())throw Error('同步失败');
  return method==='GET'?res.json():null;
 }
 function startShelf(){
  const id=++epoch;account=token();mailTotal=0;portrait=0;pendingRise=0;portraitSeq++;identityName='';myLevel='';refreshName();ready=false;shelf.clear();updates.clear();clearTimeout(timer);tab='全部';resetFilters();shelfOrder='到期优先';badge();refreshSaved();
  if(!account)return;
  syncJourney();
  timer=setTimeout(()=>{token();if(!token()&&account)startShelf()},Math.max(1,sessionExpiry()-Date.now()+30));
  rest('wiki_shelf?select=*&order=k').then(data=>{
   if(id!==epoch)return;
   shelf=new Map(data.map(v=>[v.k,v]));ready=true;refreshSaved();badge();
   if(mine.open&&pane.dataset.wait==='1')showShelf(pendingX);
   checkWatches(id);
   if(data.some(v=>v.watched))fellow('mail').then(r=>{if(id===epoch){mailTotal=r.total;badge()}}).catch(()=>{});
  }).catch(()=>{if(id!==epoch)return;entry.textContent='个人中心 · 重试';if(mine.open){pane.replaceChildren(note('同步暂时失败，请稍后重试。'),action('重试',()=>startShelf()))}});
 }
 async function checkWatches(id){
  const keys=[...shelf.values()].filter(v=>v.watched).map(v=>v.k);
  if(!keys.length)return;
  try{
   for(let i=0;i<keys.length;i+=12){
    if(id!==epoch)return;
    const data=await getPage({saved:new Set(keys.slice(i,i+12))});
    if(id!==epoch)return;
    for(const x of data.items){
     const v=shelf.get(x.catalogKey);
     if(!known.has(x.catalogKey))known.set(x.catalogKey,indexRecord(x,t));
     if(v?.watched&&watchChanged(v.watched,x))updates.set(v.k,x);
    }
    badge();
   }
   if(mine.open&&pane.dataset.home==='1'&&['关注','提醒','全部','收藏','在用'].includes(tab))pane.querySelector('.ly-tools input')?.dispatchEvent(new Event('input'));
  }catch{if(mine.open)hint.textContent='部分订阅暂时无法检查'}
 }
 async function write(items,remove=false,done=()=>{}){
  if(busy||!ready)return;
  const id=epoch,view=viewId;busy=true;
  const buttons=[...mine.querySelectorAll('button:not(:disabled)')];buttons.forEach(b=>b.disabled=true);
  try{
   if(remove)await rest('wiki_shelf?k=eq.'+encodeURIComponent(items[0].k),'DELETE');
   else await rest('wiki_shelf?on_conflict=owner_id,k','POST',items.map(({owner_id,ly_starred_at,ly_watched_at,...v})=>v));
   if(id!==epoch)return;
   for(const v of items){if(remove)shelf.delete(v.k);else shelf.set(v.k,v);if(remove||!v.watched||stamp(updates.get(v.k)||{})===v.watched)updates.delete(v.k)}
   badge();refreshSaved();if(view===viewId)done();
  }catch{if(id===epoch){if(mine.open)hint.textContent='未能保存，请检查网络后重试。';else alert('收藏未能同步，请重试。')}}
  finally{busy=false;buttons.forEach(b=>b.disabled=false)}
 }
 function record(x){return shelf.get(x.catalogKey)||{k:x.catalogKey,title:x.name,stage:0,star:false,cost:null,due:null,watched:null}}
 function bookmark(x){
  if(!ready){showShelf(x);return}
  toggleStar(record(x));
 }
 function toggleStar(current,done){
  const v={...current,star:!current.star};
  write([v],!v.star&&!v.stage&&!v.watched&&v.cost==null&&!v.due,()=>done?.(v));
 }
 let pendingX=null;
 let shelfQuery='',shelfOrder='到期优先',shelfStage='全部状态';
 function resetFilters(){shelfQuery='';shelfStage='全部状态'}
 function pageTitle(title){
  mine.classList.remove('reading');
  viewId++;heading.textContent=title;pane.replaceChildren();hint.textContent='';mine.scrollTop=0;pane.dataset.home='';pane.dataset.wait='';
 }
 function showShelf(x=null){
  pendingX=x;pageTitle(x?.name||'个人中心');if(!mine.open)mine.showModal();
  if(!token()){heading.textContent='邮箱登录';loginUI(pane,()=>{if(!mine.open)return;if(x)showShelf(x);else mine.close()});return}
  if(!ready){pane.dataset.wait='1';pane.append(note('正在同步个人记录…'));startShelf();return}
  if(x)edit(x);else home();
 }
 mine.addEventListener('close',()=>{viewId++;pane.replaceChildren();pendingX=null;if(authDirty){authDirty=false;refreshDialog()}});
 window.addEventListener('pageshow',e=>{if(e.persisted){if(mine.open)mine.close();startShelf()}});
 window.addEventListener('wiki-account',()=>{authDirty=mine.open;startShelf();if(!account&&mine.open)mine.close()});
 function edit(x){
  const v=record(x),form=el('form');
  const field=(title,type,value)=>{const l=el('label',title),i=el('input');i.type=type;if(type==='checkbox'){i.checked=!!value;l.prepend(i)}else{i.value=value??'';l.append(i)}form.append(l);return i};
  const stage=el('select');stages.forEach((s,i)=>stage.add(new Option(s,i)));stage.value=v.stage;
  const label=el('label','使用状态');label.append(stage);form.append(label);
  const star=field(' 收藏到账号','checkbox',v.star),watch=field(' 关注档案变动','checkbox',v.watched);
  form.append(note('关注后，若档案从关闭注册或邀请制变为开放，下次同步时会在「提醒」内单独标出。'));
  const cost=field('累计支出（元，可留空）','number',v.cost);cost.min=0;cost.max=99999999.99;cost.step='.01';
  const due=field('到期日（长期有效请留空）','date',v.due);due.min='1900-01-01';due.max='9999-12-31';
  const save=el('button','保存','primary');save.type='submit';
  const next={...v,title:x.name};
  form.onsubmit=e=>{e.preventDefault();const item={...next,stage:+stage.value,star:star.checked,cost:cost.value===''?null:+cost.value,due:due.value||null,watched:watch.checked?(updates.get(v.k)?stamp(updates.get(v.k)):find(v.k)?.x.signup?stamp(find(v.k).x):v.watched||stamp(x)):null};
   if(!item.stage&&!item.star&&!item.watched&&item.cost===null&&!item.due){hint.textContent='请至少填写一项，或移除记录。';return}
   write([item],false,()=>{if(tab==='账户'||tab==='推荐'||tab==='评价')tab='全部';home();hint.textContent='已保存到个人中心'})};
  form.append(row(action('返回个人中心',()=>showShelf()),save));
  if(shelf.has(v.k))form.append(action('移除个人记录',()=>{if(confirm('移除该服的收藏、账本、状态与订阅？评论会保留。'))write([v],true,()=>home())},'danger'));
  pane.append(note('仅自己可见 · 到期前 14 天起在站内提醒'),form);
 }
 function visit(k,name,reviews=false){mine.close();setTimeout(()=>open({x:{catalogKey:k,name}},reviews),0)}
 async function recommendations(id,list){
  const target=el('div');target.style.cssText='display:grid;gap:12px';target.append(note('正在匹配档案…'));pane.append(target);
  try{
   const refs=list.filter(v=>v.stage!==4&&v.stage!==2&&(v.stage===1||v.stage===3||v.star||v.watched)).sort((a,b)=>(b.stage===1)-(a.stage===1)).slice(0,12);
   const byKey=new Map(refs.map(v=>[v.k,v])),weights=new Map();
   if(refs.length){
    const src=await getPage({saved:new Set(byKey.keys())});if(viewId!==id)return;
    for(const x of src.items){
     const v=byKey.get(x.catalogKey);
     if(v&&x.nature&&x.nature!=='未分类')weights.set(x.nature,(weights.get(x.nature)||0)+(v.stage===1?3:v.star?2:1));
    }
   }
   const types=[...weights].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,2);
   const pages=await Promise.all([...types,''].map(nature=>getPage({nature,state:'正常运营',sort:nature?'rating':'updatedAt'})));
   if(viewId!==id)return;
   const result=new Map();
   for(const page of pages)for(const x of page.items){
    if(!shelf.has(x.catalogKey)&&x.state==='正常运营'&&!result.has(x.catalogKey))result.set(x.catalogKey,x);
   }
   target.replaceChildren(note(types.length?'根据在用、收藏和关注的服务器类型推荐，已排除个人记录中的档案。':'先看看近期更新的正常运营档案。收藏或标记在用后，这里会优先匹配同类。'));
   for(const x of [...result.values()].slice(0,6)){
    const card=el('article');
    card.append(el('strong',x.name),note(types.includes(x.nature)?'与你常用或收藏的类型相同 · '+x.nature:[x.nature,'近期更新'].filter(Boolean).join(' · ')),action('查看档案',()=>visit(x.catalogKey,x.name)));target.append(card);
   }
   if(!result.size)target.append(note('本批暂无新的匹配档案。'));
  }catch{if(viewId===id)target.replaceChildren(note('推荐暂时无法读取'),action('重试',home))}
 }
 const roll=el('dialog',undefined,'ly-roll'),titleBar=el('div',undefined,'ly-titlebar'),titleEl=$('wiki-title');
 const reveal=action(tr('天机榜','Ranks'),()=>explore.board(),'ly-rank-open');
 reveal.setAttribute('aria-haspopup','dialog');titleEl.before(titleBar);const hallLinks=el('div',undefined,'hall-links'),askButton=action(tr('悬赏阁','Q&A'),()=>community(),'hall-ask');
 askButton.setAttribute('aria-haspopup','dialog');submitLink.className='mini-submit';hallLinks.append(submitLink,askButton,reveal);titleBar.append(titleEl,hallLinks);
 const sheet=el('div',undefined,'ly-inside'),head=el('header'),headingRank=el('h2','良友仙榜'),listRank=el('div',undefined,'ly-roll-list'),guide=el('details'),foot=el('footer');
 headingRank.id='ly-rank-title';roll.setAttribute('aria-labelledby',headingRank.id);
 const closeRank=action('×',()=>roll.close(),'ly-close');closeRank.setAttribute('aria-label','关闭仙榜');
 head.append(headingRank,closeRank);listRank.setAttribute('aria-live','polite');
 const discussionRule='论道台、宗门合计每天最多 +2（北京时间）。署名主题首次收到他人有效回复，或署名回复他人主题，每个主题各人只计 +1。匿名发言不给本人加分。';
 const colors=['#b3d7e3','#8ddcc3','#ffce74','#c8acff','#ffe4ab'];
 const steps=el('div',undefined,'ly-steps');
 seatNames.forEach((name,i)=>{const step=el('span',name);step.style.color=colors[i];step.append(el('small',[0,3,10,25,60][i]+' 分'));steps.append(step)});
 guide.append(el('summary','境界与修为'),steps,el('p','每份公开评价积 3 分，每参与一条不同的公开讨论积 1 分，悬赏回答获采纳积 2 分。回复自己的评价不计分。'),el('p',discussionRule),el('p','化神后继续修行，累计 100、160、240 修为分别达到中境、后境、圆满。特授境界保留，进度按实际贡献计算。'));
 guide.append(action('展示设置',()=>{roll.close();tab='全部';resetFilters();showShelf()},'ly-roll-link'));
 function paintRealm(target,name,i){
  target.classList.toggle('ly-ascended',i===4);
  target.style.setProperty('--tone',colors[i]);
  const seal=el('span',undefined,'ly-seal'),stack=el('span',undefined,'ly-nameplate'),caret=el('span',undefined,'ly-caret');
  stack.append(el('span',name,'ly-public-name'),el('small',seatNames[i]+'期','ly-realm'));
  decorate(seal,portrait);target.replaceChildren(seal,stack,caret);
 }
 function openBoard(){
  if(!roll.open)roll.showModal();monthly=false;roll.scrollTop=0;guide.open=false;displayRoll()
 }
 let monthly=false;
 const periods=el('div',undefined,'periods');
 for(const [mode,title] of [[false,'总榜'],[true,'本月仙榜']]){
  const b=action(title,()=>{monthly=mode;displayRoll()},'');periods.append(b);
 }
 sheet.append(head,periods,listRank,guide);roll.append(sheet);document.body.append(roll);
 let rollSeq=0,originY=null;
 head.addEventListener('touchstart',e=>{originY=e.touches[0].clientY},{passive:true});
 head.addEventListener('touchend',e=>{if(originY!==null&&e.changedTouches[0].clientY-originY>65)roll.close();originY=null},{passive:true});
 roll.addEventListener('click',e=>{if(e.target===roll)roll.close()});
 roll.addEventListener('close',()=>{rollSeq++;guide.open=false});
 // NPCs have a display realm only, never an account or actual contribution score.
 const spirits='木木 今天也没睡醒 k7 一只方糖 阿远的硬盘 迟到两分钟 竹 电影看到一半 nora_7 小满 半碗牛肉面 没开字幕 山外有风 LEO. 等雨停了再走 麦子不加糖 十七 只看不收藏 云游中 7号放映厅 青柠 今晚吃点啥 老周在摸鱼 嗯 周末再说吧 小熊没带伞 Qiu_ 拾光机 夏天的冰可乐 烟火 早八起不来 番茄炒蛋 404号房 一杯温水就好 暮色里 阿北'.split(' ');
 function realmRows(people){
  const key=n=>n.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const used=new Set(people.map(p=>key(p.nickname)));
  const count=Math.max(0,spirits.length-Math.max(0,people.length-100));
  const rivals=spirits.slice(0,count).map((base,i)=>{
   let nickname=base,serial=1;
   while(used.has(key(nickname)))nickname=base+'·'+serial++;
   used.add(key(nickname));
   return {nickname,level:i<3?4:i<10?3:i<21?2:1,npc:true};
  });
  return [...people.slice(0,136),...rivals].sort((a,b)=>b.level-a.level);
 }
 async function displayRoll(){
  if(!roll.open)return;
  const seq=++rollSeq;
  listRank.replaceChildren(el('p','正在读取仙榜…'));
  try{
   Array.from(periods.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===monthly)));
   let data;
   if(monthly){
    const res=await fetch(ROOT+'/rest/v1/rpc/wiki_monthly_roll',{headers:{apikey:KEY},cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!res.ok)throw Error('读取失败');data=await res.json();
   }else data=await honorRoll();
   if(seq!==rollSeq)return;
   const {items}=data;
   const people=items.filter(v=>v&&typeof v.nickname==='string'&&Number.isInteger(v.level)&&v.level>=1&&v.level<=5);
   listRank.replaceChildren();listRank.scrollTop=0;
   if(monthly){
    listRank.append(el('p',data.period+' · 按本月新增修为排序，境界按累计修为显示。'));
    if(!people.length)listRank.append(el('p','本月尚无人上榜。发表评价或参与讨论，审核通过后即可积累修为。'));
   }
   (monthly?people:realmRows(people)).forEach(({nickname,level,npc},i)=>{
    const line=el('div',undefined,'ly-seat'),tag=el('span',seatNames[level-1]+'期');tag.style.color=colors[level-1];
    const name=el('b',nickname);
    const identity=el('div',undefined,'ly-identity'),flag=el('em',npc?'原住民':'良友阁',npc?'ly-origin ly-fiction':'ly-origin ly-guild');
    flag.title=npc?'虚构角色':'本站用户';identity.append(name,flag);
    line.append(el('small',String(i+1).padStart(2,'0')),identity,tag);listRank.append(line)
   });

  }catch{if(seq===rollSeq)listRank.replaceChildren(el('p','仙榜暂时无法读取'),action('重试',displayRoll,'ly-roll-link'))}
 }
 function visibility(host,m){
  const label=el('label',undefined,'ly-visibility'),check=el('input'),tip=note('仅公开昵称和境界，服库私密。');
  check.type='checkbox';check.checked=!!m.visible;
  label.append(check,el('span','在仙榜展示'));const privacy=el('div',undefined,'ly-privacy');privacy.append(label,tip);host.append(privacy);
  check.onchange=async()=>{
   const next=check.checked;check.disabled=true;
   try{await setVisibility(next);tip.textContent=next?'已加入仙榜，最多展示 136 位。':'已从仙榜隐藏，公开评论不受影响。';displayRoll()}
   catch(e){check.checked=!next;tip.textContent=e.message}
   finally{check.disabled=false}
  };
 }
 async function dao(op,k='',val=''){
  const t=token();
  if(!t||account!==t)throw Error('登录已过期');
  const res=await fetch(ROOT+'/rest/v1/rpc/wiki_dao',{method:'POST',cache:'no-store',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({op,k,val}),signal:AbortSignal.timeout(12000)});
  const data=await res.json();
  if(!res.ok||t!==token())throw Error('未能同步');
  return data;
 }
 function guardButton(label,task,cls=''){
  const b=action(label,async()=>{
   const id=viewId;b.disabled=true;hint.textContent='';
   try{await task(id,b)}catch{if(viewId===id)hint.textContent='操作未完成，请检查网络、权限或认证状态后重试。'}
   finally{b.disabled=false}
  },cls);
  return b;
 }
 function markIcon(i){
  const paths=[
   'M12 2C14 8 21 9 20 15A8 8 0 0 1 4 14Q4 11 7 8Q7 12 10 12Q13 9 12 2ZM12 15Q17 20 12 22Q7 20 12 15Z',
   'M6 3H17Q20 3 20 6V17H8V6Q8 3 6 3Q3 3 3 7H8M8 17H5Q5 21 8 21H19Q22 21 22 17H20M11 8H16M11 12H15',
   'M12 2L20 5V12Q20 19 12 22Q4 19 4 12V5ZM8 12L11 15L16 9',
   'M2 6L7 11L12 3L17 11L22 6L19 17H5ZM6 21H18'
  ];
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',paths[i]);svg.append(path);return svg;
 }
 function achievements(host,id,list,realm,daoName){
  const body=el('div',undefined,'dao-body'),meterBox=el('div',undefined,'dao-meter'),grid=el('div',undefined,'dao-medals');
  const explain=el('div',undefined,'dao-explain'),summary=el('div',undefined,'ly-figures'),tip=note('读取修为…');
  const score=el('span','—'),count=el('span','—');
  for(const [title,value,fn] of [['修为',score,()=>{explain.hidden=!explain.hidden}],['仙缘收藏',el('span',list.filter(v=>v.star).length),()=>switchTo('收藏')],['贡献记录',count,()=>journal('ledger')]]){
   const b=action('',fn,'');b.append(value,note(title));summary.append(b);
  }
  explain.hidden=true;
  explain.append(note(discussionRule),note('每个服的公开评价 +3，同一原评下的有效讨论 +1，悬赏采纳 +2。回复自己的评价不计分。'),note('贡献以当前公开记录为准，签到与收藏不改变仙榜排名。'));
  const extra=el('div',undefined,'journey-extra');let latestMerit,latestDesk;
  const practice=el('div',undefined,'dao-practice'),help=note(''),box=el('div',undefined,'dao-badges');
  help.setAttribute('aria-live','polite');
  box.append(row(el('b','仙途成就'),action('修炼明细 ›',()=>journal('ledger'),'dao-link')),grid,help);
  body.append(summary,explain,tip,meterBox,box,practice,extra);medalsPanel(body);host.append(body);showRise();
  function loadMerit(){
   tip.textContent='读取修为…';
   getMerit().then(m=>{
    if(viewId!==id)return;
    const r=rankOf(m);myLevel=r.label;badge();
    host.style.setProperty('--hue',colors[r.index]);
    realm.textContent=r.label+(r.phase?' · '+r.phase:'');
    daoName.textContent='道号 · '+r.title;
    score.textContent=r.points.toLocaleString('zh-CN');count.textContent=m.reviews+m.threads+(m.answers||0);
    tip.remove();
    const status=el('div',undefined,'dao-line');
    if(r.next){
     const progress=el('progress');progress.max=r.next-r.floor;progress.value=r.points-r.floor;
     progress.setAttribute('aria-label','本境突破进度');
     status.append(note('距'+seatNames[r.index+1]+'期还差 '+(r.next-r.points)+' 修为'),el('b',Math.floor(progress.position*100)+'%'));
     meterBox.append(status,progress);
    }else{
     const goals=[100,160,240],phases=['初境','中境','后境','圆满'];
     const step=goals.filter(n=>r.points>=n).length;
     realm.textContent=r.label+' · '+phases[step];
     if(r.granted)meterBox.append(note('管理员特授 · 境界保留，修为按实际贡献累计'));
     if(step===3)meterBox.append(note('化神圆满 · 已达最高境界'));
     else{
      const bar=el('progress'),base=step?goals[step-1]:r.granted?0:60;
      bar.max=goals[step]-base;bar.value=r.points-base;bar.setAttribute('aria-label','化神修炼进度');
      status.append(note('距化神'+phases[step+1]+'还差 '+(goals[step]-r.points)+' 修为'),el('b',Math.floor(bar.position*100)+'%'));
      meterBox.append(status,bar);
     }
    }
    const rules=[['初入仙途','首映之印',m.reviews,1,'公开评价'],['万卷藏经','全景之眼',m.reviews,5,'公开评价'],['护阁使者','银幕回响',m.threads,3,'有效讨论'],['一方仙尊','金幕勋章',Math.min(m.reviews,m.threads),10,'评价和讨论各']];
    const next=rules.findIndex(a=>a[2]<a[3]);
    rules.forEach(([title,medal,n,target,unit],i)=>{
     const earned=r.badges.includes(medal);
     const info=medal+' · '+(earned?'已达成':i===3?'评价 '+m.reviews+'/10 · 讨论 '+m.threads+'/10':unit+' '+n+'/'+target);
     const b=action('',()=>{help.textContent=info;for(const item of grid.children)item.setAttribute('aria-pressed',String(b===item))},earned?'earned':'');
     b.append(markIcon(i),el('span',title));b.setAttribute('aria-label',title+' '+info);grid.append(b);
     if(i===next||next===-1&&i===3)help.textContent=info;
    });
    if(r.badges.length)explain.append(note('已获印记 · '+r.badges.join('、')));
    latestMerit=m;if(latestDesk)secrets(extra,m,latestDesk);
    visibility(body,m);
   }).catch(()=>{if(viewId===id)tip.replaceChildren(action('修为读取失败，重试',loadMerit))});
  }
  loadMerit();
  function paint(d){
   if(viewId!==id)return;
   latestDesk=d;if(latestMerit)secrets(extra,latestMerit,d);
   const sign=guardButton('今日修炼',async()=>paint(await dao('practice')),'dao-sign');
   const title=d.days>=100?'百日道心':d.days>=30?'静修真人':d.days>=7?'七日行者':'初修道友';
   const description=el('div');description.append(el('b',title+' · '+d.days+' 天'),note('连续 '+d.streak+' 天 · 北京时间零点更新'));
   practice.replaceChildren(description,d.done?el('b','今日已修'):sign);
   const unread=d.messages.filter(v=>v.unread).length;
   const mail=action('传音'+(unread?' · '+unread:'')+' ›',()=>journal('desk'),'dao-link');
   practice.append(row(mail,action('在用 '+list.filter(v=>v.stage===1).length,()=>switchTo('在用'),'dao-link'),action('关注 '+list.filter(v=>v.watched).length,()=>switchTo('关注'),'dao-link')));
  }
  function loadDesk(){dao('desk').then(paint).catch(()=>practice.replaceChildren(action('重新读取签到与传音',loadDesk)))}
  loadDesk();
 }
 async function journal(op){
  pageTitle(({desk:'传音 · 站内消息',ledger:'修炼明细',claims:'服主认证审核',stewards:'宗主审核'})[op]);
  const id=viewId,loading=note('正在读取…');
  pane.append(action('‹ 返回洞府',home,'ly-settings'),loading);
  try{
   const d=await dao(op);if(id!==viewId)return;loading.remove();
   if(op==='claims'||op==='stewards'){
    const steward=op==='stewards';
    pane.append(note(steward?'宗主仅管理本服社区。请核对申请理由或截图，审核后清除材料。':'核对服务器名称和申请人的管理权限。截图存疑时请独立核实。审核完成后图片自动删除。'));
    for(const v of d){
     const card=el('article',undefined,'proof-form');
     card.append(el('strong',v.server),note((v.nickname||'未设置昵称')+' · '+new Date(v.changed).toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'})));
     if(v.reason)card.append(el('p',v.reason,'reason'));
     const decide=(label,mode)=>guardButton(label,async()=>{
      if(!confirm(label+'「'+v.server+'」？'))return;
      await dao(steward?'steward_'+mode:mode,v.id);if(id===viewId)journal(op);
     });
     if(v.status==='approved')card.append(decide(steward?'撤销宗主':'撤销认证','revoke'));
     else if(v.own)card.append(note('请另一位管理员审核'));
     else{
      const accept=decide(steward?'任命宗主':'通过认证','approve');
      accept.disabled=true;
      if(v.has_image){
       const view=guardButton('查看证明图片',async()=>{
        const {jpg}=await dao(steward?'steward_proof':'proof_image',v.id);
        if(id!==viewId)return;
        const image=el('img');image.alt='申请证明截图';image.src='data:image/jpeg;base64,'+jpg;
        await image.decode();if(id!==viewId)return;
        const zoom=action('放大查看',()=>{
         const expanded=frame.classList.toggle('expanded');zoom.textContent=expanded?'适应宽度':'放大查看';
        });
        const frame=el('div',undefined,'proof-frame');frame.append(image);
        view.replaceWith(frame,zoom);accept.disabled=false;
       });
       card.append(view);
      }else if(steward&&v.reason){accept.disabled=false}else if(v.proof){card.append(note('旧版公告 · '+v.proof),note('LY-'+v.id));accept.disabled=false}
      else card.append(note('没有可查看的证明图片。'));
      card.append(row(accept,decide('驳回','reject')));
     }
     pane.append(card);
    }
    if(!d.length)pane.append(note('暂无申请。'));return;
   }
   const mail=op==='desk',items=mail?d.messages:d;
   pane.append(note(mail?'最近 30 条对你评价的公开回复':'最近 100 条计分记录 · 仅统计当前公开贡献'));
   if(mail&&items.some(x=>x.unread))pane.append(guardButton('全部标为已读',async()=>{
    await dao('seen','',items.map(x=>x.id).join(','));if(viewId===id)journal('desk');
   }));
   if(!items.length)pane.append(note(mail?'还没有收到回复。':'暂无贡献。写下真实体验，审核通过后即可积累修为。'));
   for(const v of items){
    if(!mail&&/^dialogue:[a-f0-9-]{36}:/.test(v.server)){
     const key=v.server.slice(46),topic=v.server.slice(9,45),card=el('article');
     card.append(el('strong',(key?'宗门':'论道台')+'讨论 +1'),note(hallDate(v.ts)),action('查看讨论 ›',()=>community(key?find(key)?.x||{catalogKey:key,name:key}:{forum:true},'thread',{id:topic})));
     pane.append(card);continue;
    }
    if(!mail&&v.pts===2){
     const reward=el('article');reward.append(el('strong','回答获采纳 +2'),note(hallDate(v.ts)),action('查看悬赏 ›',()=>community(null,'thread',{id:v.server})));pane.append(reward);continue;
    }
    const card=el('article'),name=shelf.get(v.server)?.title||find(v.server)?.x.name||v.server;
    const date=new Date(v.ts).toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'});
    card.append(row(el('strong',mail?(v.unread?'● ':'')+v.nickname:v.pts===3?'公开评价 +3':'参与讨论 +1'),note(date)));
    if(mail)card.append(el('p',v.body));
    card.append(action(name+' · 查看评价 ›',()=>visit(v.server,name,true)));pane.append(card);
   }
  }catch{if(id===viewId)loading.replaceChildren(action('读取失败，重试',()=>journal(op)))}
 }
 async function encodeProof(file,topic=false){
  if(!file||!file.size||file.size>25*1024*1024)throw Error('请选择 25 MB 以内的图片。');
  if(!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type))throw Error('请上传手机截图或 JPG、PNG、WebP 图片。');
  const image=new Image(),src=URL.createObjectURL(file);
  try{
   image.src=src;
   try{await image.decode()}catch{throw Error('无法读取这张图片，请试试手机截屏后上传。')}
   const canvas=el('canvas'),ctx=canvas.getContext('2d',{alpha:false});
   if(!ctx)throw Error('当前浏览器无法处理图片。');
   for(const edge of topic?[1600,1280,960,720,480]:[2400,1800,1400,1024]){
    const scale=Math.min(1,edge/Math.max(image.naturalWidth,image.naturalHeight));
    canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    for(const quality of [.9,.78]){
     const data=canvas.toDataURL('image/jpeg',quality);
     if(data.startsWith('data:image/jpeg;base64,')&&data.length<=(topic?218475:819223))return data;
    }
   }
   throw Error('图片过大，请裁剪到关键区域后重试。');
  }finally{URL.revokeObjectURL(src)}
 }
 // Community views reuse the existing login and modal, without loading feeds on the directory.
 const communityKinds={ask:'提问',answer:'回答',news:'公告',maintenance:'维护',registration:'注册动态',poll:'宗门投票',talk:'讨论'};
 const pulseGroups=[
  ['player','播放体验',['秒开','流畅','卡顿','无法播放']],
  ['service','服务状态',['正常','维护','失联','恢复']],
  ['signup','注册状态',['开放','关闭','限时开放']],
  ['update','资源更新',['及时','一般','缓慢']],
  ['isp','网络运营商',['电信','联通','移动','其他']]
 ];
 function hall(title){
  pageTitle(title);if(!mine.open)mine.showModal();
  const panel=el('div',undefined,'hall');pane.append(panel);
  return panel;
 }
 function hallLogin(back){
  pageTitle('邮箱登录');loginUI(pane,()=>{if(mine.open)back()});
 }
 async function interact(cmd,s='',p={}){
  const t=token(),headers={apikey:KEY,'Content-Type':'application/json'};
  if(t)headers.Authorization='Bearer '+t;
  const res=await fetch(ROOT+'/rest/v1/rpc/wiki_community',{method:'POST',headers,body:JSON.stringify({cmd,s,p}),cache:'no-store',signal:AbortSignal.timeout(12000)});
  const data=await res.json();
  if(token()!==t)throw Error('登录状态已变化，请重新打开。');
  if(!res.ok)throw Error(data.code==='23505'?'你已经参与过了，请刷新查看。':({'image quota':'24 小时内最多发布 3 张配图。','storage full':'配图空间不足，请先移除图片或稍后再试。','invalid image':'配图无效，请重新选择。',quota:'今天的参与次数已达上限。',duplicate:'请勿重复提交相同内容。',closed:'该问题已解决或不能采纳此回答。','invalid vote':'投票已结束或选项无效。','verified owner only':'仅该服认证服主可发布。',disabled:'社区暂时关闭。','login required':'请重新登录。'})[data.message]||'操作未完成，请刷新重试。');
  return data;
 }
 function hallAction(label,fn,cls=''){
  const b=action(label,async()=>{
   const id=viewId;b.disabled=true;hint.textContent='';
   try{await fn(id)}
   catch(e){if(id===viewId){hint.textContent=e.message||'网络异常，请稍后再试。';mine.scrollTop=0}}
   finally{b.disabled=false}
  },cls);return b;
 }
 const hallDate=d=>new Date(d).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
 function pulse(x){
  const host=hall('天机阁 · '+x.name),id=viewId,summary=el('article',undefined,'pulse-card'),results=el('div',undefined,'pulse-results');
  const form=el('article',undefined,'pulse-form'),stamp=note('读取中…'),total=el('strong','近 24 小时');
  let draft={},editing=false,seq=0,timer;
  const valid=()=>id===viewId&&mine.open;
  const edit=action('反馈体验',()=>{form.hidden=!form.hidden;edit.textContent=form.hidden?'反馈体验':'收起反馈';if(!form.hidden)form.scrollIntoView({block:'nearest'})},'primary');
  summary.append(row(total,hallAction('刷新',()=>load(),'hall-link')),stamp,note('同一账号仅保留最新一次反馈，不影响正式评分。'));
  host.append(summary,token()?edit:action('登录后反馈',()=>hallLogin(()=>pulse(x)),'primary'),form,results);
  form.hidden=true;form.append(el('strong','刚才使用时，体验如何？'),note('只选你能确认的项目。再次提交将替换上一次反馈。'));
  const buttons=[],menus=[];
  for(const [key,label,choices] of pulseGroups){
   const group=el('div',undefined,'hall-chips');form.append(note(label),group);
   for(const choice of choices){
    const b=action(choice,()=>{editing=true;if(draft[key]===choice)delete draft[key];else draft[key]=choice;sync()},'');
    buttons.push([b,key,choice]);group.append(b);
   }
  }
  const extra=el('details',undefined,'lx-feed'),grid=el('div',undefined,'lx lx-grid');
  extra.append(el('summary','地区与播放数据 · 自愿填写'),note('不自动定位。反馈会进入线路统计，地区等细项至少 3 人才显示。每个账号每服每天保留一次有效记录。'),grid);
  for(const [k,title,opts] of extraChoices){
   const label=el('label',undefined,'lx-field'),menu=el('select');menu.add(new Option('跳过',''));
   for(const choice of opts)menu.add(new Option(choice,choice));menu.setAttribute('aria-label',title);
   menu.onchange=()=>{editing=true;if(menu.value)draft[k]=menu.value;else delete draft[k]};
   label.append(el('span',title),menu);grid.append(label);menus.push([menu,k]);
  }
  form.append(extra);
  function sync(){for(const [b,k,v] of buttons)setPressed(b,draft[k]===v);for(const [m,k] of menus)m.value=draft[k]||''}
  const submit=hallAction('提交反馈',async()=>{
   if(!['player','service','signup','update'].some(k=>draft[k]))throw Error('请至少选择一项体验或状态。');
   const job=++seq;
   const data=await interact('report',x.catalogKey,{choices:draft});
   if(!valid()||job!==seq)return;
   editing=false;form.hidden=true;edit.textContent='反馈体验';paint(data);hint.textContent='反馈已更新';mine.scrollTop=0;
  },'primary');
  form.append(submit);
  function paint(data){
   total.textContent='近 24 小时 · '+data.total+' 人反馈';
   stamp.textContent=(data.total<3?'样本不足，仅供参考 · ':'')+(data.latest?'最近反馈 '+hallDate(data.latest):'暂无反馈')+' · 每分钟刷新';
   if(!editing){draft={...(data.mine||{})};sync()}
   results.replaceChildren();
   for(const [key,title,choices] of [...pulseGroups,...extraChoices]){
    const stats=data.stats.filter(v=>v.key===key).sort((a,b)=>b.n-a.n);
    if(!stats.length)continue;
    const card=el('article'),n=stats.reduce((sum,r)=>sum+r.n,0);
    card.append(el('b',title+(key==='isp'||extraChoices.some(([k])=>key===k)?' · 至少 3 人':'')));
    for(const v of stats){
     const line=el('div',undefined,'pulse-bar'),bar=el('progress');
     bar.max=key==='isp'||extraChoices.some(([k])=>key===k)?data.total:n;bar.value=v.n;bar.setAttribute('aria-label',v.value);
     line.append(note(v.value),bar,note(v.n+' 人'));card.append(line);
    }
    results.append(card);
   }
  }
  async function load(){
   clearTimeout(timer);
   if(!valid())return;
   if(!document.hidden&&!submit.disabled){
    const job=++seq;
    try{const data=await interact('pulse',x.catalogKey);if(valid()&&seq===job)paint(data)}
    catch{if(valid()&&seq===job)stamp.textContent='未能同步最新反馈，请重试。'}
   }
   if(valid())timer=setTimeout(load,60000);
  }
  load();
 }
 function community(x=null,mode='all',thread=null,offset=0,back=null,message=''){
  const forum=!!x?.forum,category=x?.filter||'',server=x?.catalogKey||'',queue=mode==='queue',following=mode==='following',guild=!!server;
  const host=hall(forum?'论道台':queue?'社区审核':following?'宗门动态':guild?'宗门':'悬赏阁'),id=viewId;
  mine.classList.toggle('reading',!!thread);
  host.classList.toggle('sect-stream',guild&&!thread);
  const live=()=>id===viewId&&mine.open;
  const reopen=(msg='')=>community(x,mode,thread,offset,back,msg);
  const retry=()=>reopen();
  const change=(next)=>community(x,next);
  const enter=t=>community(x,'thread',t,0,retry);
  const previous=back||(()=>change(forum?'forum':'all'));
  if(message)hint.textContent=message;
  if(thread)host.append(action('‹ 返回列表',previous,'hall-link'));
  else if(!queue&&!following){
   const nav=el('div',undefined,'periods');
   for(const [k,title] of forum?[['forum','全部帖子'],['myforum','我参与的']]:guild?[['all','最新'],['official','公告投票'],['discuss','讨论']]:[['all','全部'],['open','待解答'],['mine','我参与的']]){
    const b=action(title,()=>['mine','myforum'].includes(k)&&!token()?hallLogin(()=>change(k)):change(k),'');setPressed(b,mode===k);nav.append(b);
   }
   host.append(nav);
   if(forum){
    const chips=el('div',undefined,'hall-chips');
    for(const key of ['','闲聊','经验','求助','分享']){
     const b=action(key||'全部',()=>community({forum:true,filter:key},mode),'');setPressed(b,key===category);chips.append(b);
    }
    host.append(chips);
   }
  }
  const loading=note('正在读取…');host.append(loading);
  const compose=(kind,caption)=>{
   if(!token())return action('登录后'+caption,()=>hallLogin(retry),'');
   const panel=el('details',undefined,'hall-editor'),summary=el('summary',caption),form=el('div',undefined,'hall-fields');
   panel.append(summary,form);
   const text=el('textarea'),poll=el('input');
   text.maxLength=800;text.rows=4;text.setAttribute('aria-label',caption);
   text.placeholder=kind==='ask'?'说清需求、网络环境和已尝试的方法（至少 6 字）':'写下具体内容（至少 3 字）';
   const type=el('select');type.setAttribute('aria-label','发布类型');
   const headline=el('input');
   if(forum&&!thread){
    headline.maxLength=60;headline.placeholder='标题（2–60 字）';headline.setAttribute('aria-label','帖子标题');
    type.setAttribute('aria-label','帖子分类');for(const tag of ['闲聊','经验','求助','分享'])type.add(new Option(tag,tag));type.value=category||'闲聊';
    text.placeholder='分享你的发现、经验或想讨论的话题…';form.append(type,headline);
   }
   if(kind==='official'){
    for(const k of ['news','maintenance','registration','poll'])type.add(new Option(communityKinds[k],k));
    form.append(type);poll.hidden=true;poll.placeholder='2–4 个选项，以逗号分隔';poll.setAttribute('aria-label','投票选项');
    type.onchange=()=>poll.hidden=type.value!=='poll';
   }
   form.append(text);if(kind==='official')form.append(poll,note('投票开放 7 天，每人限投一次。'));
   else form.append(note('请勿发布密码、令牌等隐私信息。普通用户提交后需审核。'));
   const alias=el('select'),file=el('input'),preview=el('img'),imageHint=note(''),remove=action('移除配图',clearPhoto,'hall-link');
   let image='',encoding=false,version=0;
   function clearPhoto(){
    version++;encoding=false;image='';file.value='';preview.removeAttribute('src');preview.hidden=remove.hidden=true;imageHint.textContent='';
   }
   if(forum){
    alias.setAttribute('aria-label','发布身份');
    alias.add(new Option('显示昵称'+(identityName?' · '+identityName:''),'named'));
    alias.add(new Option('匿名道友','anonymous'));
    if(thread?.anonymous&&thread?.own){alias.value='anonymous';alias.disabled=true}
    const privacy=note('');
    alias.onchange=()=>{privacy.textContent=alias.value==='anonymous'?'公开只显示「匿名道友」。后台保留账号记录，不计本人修为。请隐去正文和图片中的身份信息。':'公开显示昵称。有效讨论可获得修为。'};
    alias.onchange();form.append(alias,privacy);
    if(!thread){
     const label=el('label','添加配图 · 选填');
     file.type='file';file.accept='image/jpeg,image/png,image/webp,image/heic,image/heif';file.setAttribute('aria-label','帖子配图');
     preview.alt='帖子配图预览';preview.className='topic-photo';imageHint.setAttribute('role','status');
     clearPhoto();label.append(file);
     form.append(label,note('每帖 1 张，24 小时最多 3 张。自动压缩，请先遮住账号、密钥和二维码。'),imageHint,preview,remove);
     file.onchange=async()=>{
      const f=file.files[0];clearPhoto();if(!f)return;
      const mark=version;encoding=true;imageHint.textContent='正在处理图片…';remove.hidden=false;
      try{
       const src=await encodeProof(f,true);if(mark!==version)return;
       image=src.split(',')[1];preview.src=src;preview.hidden=false;imageHint.textContent='已添加配图';
      }catch(e){if(mark===version){clearPhoto();imageHint.textContent=e.message+' 未添加配图。'}}
      finally{if(mark===version)encoding=false}
     };
    }
   }
   form.append(hallAction(forum&&!thread?'发布帖子':'提交'+caption,async()=>{
    const body=text.value.trim(),k=kind==='official'?type.value:kind;
    if(body.length<(k==='ask'?6:3))throw Error('请补充具体内容。');
    const payload={kind:k,body,id:thread?.id};
    if(forum){
     if(encoding)throw Error('配图正在处理，请稍候再发布。');
     payload.anonymous=alias.value==='anonymous';
     if(image)payload.image=image;
    }
    if(forum&&!thread){
     payload.title=headline.value.trim();payload.category=type.value;
     if(payload.title.length<2)throw Error('请填写至少两个字的帖子标题。');
    }
    if(k==='poll'){
     payload.options=poll.value.split(/[,，]/).map(v=>v.trim()).filter(Boolean);
     if(payload.options.length<2||payload.options.length>4||payload.options.some(v=>v.length>40)||new Set(payload.options.map(v=>v.toLowerCase())).size!==payload.options.length)throw Error('请填写 2–4 个不同的选项，每项最多 40 字。');
    }
    const res=await interact(forum?'forum_publish':'post',server,payload);
    if(live())community(forum&&!thread?{forum:true}:x,forum&&!thread?'forum':mode,thread,0,back,res.status==='pending'?'已提交，等待管理员审核。':'已发布');
   },'primary'));
   return panel;
  };
  function render(data){
   if(!live())return;
   loading.remove();
   const items=data.items,question=thread?(items.find(v=>v.id===thread.id)||thread):null;
   if(thread&&!offset&&!items.some(v=>v.id===thread.id)){host.append(note('内容已下架或不可见。'));return}
   const bar=row(hallAction('刷新',retry,'hall-link'));
   const manager=guild&&(data.leader||data.admin);
   const banner=el('section',undefined,'sect-hero');
   if(!thread&&(guild||forum)){
    const names=(data.stewards||[]).join('、');
    banner.append(el('small',forum?'良友仙途　/　全站交流':'良友仙途　/　宗门','eyeline'),
     el('h3',forum?'论道台':x.name),note(forum?'共 '+(data.topics||0)+' 帖 · 分享经验，结识道友':(data.topics||0)+' 条动态 · '+(names?'宗主 '+names:data.certified?'认证服主管理':'虚位以待')));
    if(guild){
     const logo=cover(find(server)?.x||x);
     logo.classList.add('sect-mark');banner.prepend(logo);
    }
    host.prepend(banner);
    if(forum&&mode==='forum'&&!category&&!offset){const box=el('div');banner.after(box);explore.feed(box)}
   }
   if(!thread&&!queue&&!following){
    if(guild){
     const watched=!!shelf.get(server)?.watched;
     const follow=hallAction(watched?'取消关注':'关注宗门',()=>{
      if(!token()){hallLogin(retry);return}
      if(!ready||busy)throw Error('服库正在同步，请稍后再试。');
      const v={...record(x),watched:watched?null:stamp(x)};
      write([v],!v.watched&&!v.star&&!v.stage&&v.cost==null&&!v.due,()=>reopen(watched?'已取消关注':'已关注，在洞府「提醒」查看宗门动态'));
     });
     const heroActions=row(follow);
     if(!data.leader)heroActions.append(action('申请宗主',()=>claimOwner(x),''));
     if(manager)heroActions.append(action(mode==='manage'?'返回宗门':'管理讨论',()=>change(mode==='manage'?'all':'manage'),''));
     banner.append(heroActions);
     if(data.leader)host.append(compose('official','发布公告或投票'));

     if(mode==='all'||mode==='discuss')host.append(compose('talk','发起讨论'));
    }else if(forum){
     const editor=compose('talk','发布新帖');
     editor.classList.add('new-topic');host.append(editor);
     if(editor.tagName==='DETAILS'){
      const summary=editor.querySelector('summary');
      summary.prepend(glyph('write'));
      editor.addEventListener('toggle',()=>{if(editor.open&&live())editor.scrollIntoView({block:'nearest'})});
     }
     if(data.admin)bar.prepend(action('社区审核',()=>community(null,'queue'),'hall-link'));
    }else{
     host.append(note('每题可采纳一个回答，答主获得 2 修为。被采纳的回答或问题下架后不再计分。'),compose('ask','提问'));
     if(data.admin)bar.prepend(action('社区审核',()=>change('queue'),'hall-link'));
     if(token())bar.append(action('宗门动态',()=>change('following'),'hall-link'));
    }
   }else if(!thread)bar.prepend(action('‹ 悬赏阁',()=>community(),'hall-link'));
   host.append(bar);
   if(!items.length)host.append(note(queue?'暂无待审核内容。':following?'暂无动态。关注服务器后，这里会汇集服主公告和投票。':thread?'暂无更多回复。':forum?'这里还没有帖子，来分享第一个话题吧。':guild?mode==='manage'?'暂无待审核讨论。':'暂时没有动态。':'暂无相关问题。'));
   function mutate(label,cmd,v,params={},confirmFirst=false){
    return hallAction(label,async()=>{
     if(!token()){hallLogin(retry);return}
     if(confirmFirst&&!confirm(label+'？'))return;
     await interact(cmd,v.server,{id:v.id,...params});
     if(!live())return;
     if(cmd==='hide'&&thread?.id===v.id)previous();
     else if(cmd==='accept')community(x,mode,thread,0,back,'已采纳，答主获得 2 修为');
     else reopen(({pin:'已置顶',unpin:'已取消置顶',approve:'已通过',hide:'已下架',vote:'已投票'})[cmd]);
    },cmd==='accept'?'primary':'');
   }
   for(const v of items){
    const card=el('article',undefined,'hall-card'),tag=v.best?'已采纳 · +2 修为':v.status==='pending'?'待审核':v.kind==='ask'?(v.solved?'已解决':'待解答'):v.category||communityKinds[v.kind];
    if(v.best||v.owner||v.steward)card.classList.add('featured');
    if(v.pinned)card.classList.add('top-post');
    card.append(row(el('strong',(v.pinned?'置顶 · ':'')+tag),note(hallDate(v.created))));
    if(v.title)card.append(el('h3',v.title));
    if((queue||following)&&v.server)card.append(note(shelf.get(v.server)?.title||find(v.server)?.x.name||v.server));
    if(queue&&v.question)card.append(note('原帖 · '+v.question));
    const author=el('div',undefined,'hall-author'),initial=el('span',Array.from(v.nickname||'道')[0],'hall-initial');
    initial.setAttribute('aria-hidden','true');
    author.append(initial,note((v.owner?'认证服主 · ':v.steward?'宗主 · ':'')+v.nickname+(v.own?' · 我':'')));
    if(v.own&&!v.anonymous&&myLevel)author.append(el('small',myLevel,'hall-level'));
    card.prepend(author);card.append(el('p',v.body,forum&&!thread?'post-snippet':''));

    if(v.has_image){
     if(thread||queue||v.status==='pending'){
      const photo=el('img'),view=el('details',undefined,'topic-picture'),caption=el('summary','查看配图');
      photo.alt='帖子配图';photo.className='topic-photo';photo.hidden=true;
      view.append(caption,photo);card.append(view);
      let pending=false;
      const fetchPhoto=async()=>{
       if(pending||!photo.hidden||!view.open)return;
       pending=true;caption.textContent='正在读取配图…';
       try{
        const result=await interact('photo','',{id:v.id});
        if(!live())return;
        if(!result.image)throw Error();
        photo.src='data:image/jpeg;base64,'+result.image;await photo.decode();
        photo.hidden=false;caption.textContent='帖子配图 · 点击展开或收起';
       }catch{caption.textContent='配图未加载，点击重试';view.open=false}
       finally{pending=false}
      };
      view.ontoggle=fetchPhoto;view.open=true;
     }else card.append(note('含 1 张配图'));
    }
    if(v.kind==='poll'&&v.options){
     const total=v.options.reduce((sum,_,i)=>sum+Number(v.counts?.[i]||0),0);
     v.options.forEach((label,i)=>{
      const b=mutate((v.vote===i?'✓ ':'')+label+' · '+(v.counts?.[i]||0)+' 票','vote',v,{choice:i});
      b.classList.add('vote-share');
      b.style.setProperty('--share',(total?100*(v.counts?.[i]||0)/total:0)+'%');
      b.disabled=v.vote!=null||v.expired||queue;card.append(b);
     });
     card.append(note(v.expired?'投票已结束':'截止 '+hallDate(Date.parse(v.created)+604800000)+' · 每人一票'));
    }
    const actions=row();
    if(!thread&&!queue&&v.status==='live'){
     const openTopic=()=>following?community({name:shelf.get(v.server)?.title||v.server,catalogKey:v.server},'thread',v,0,retry):enter(v);
     actions.append(action(v.kind==='ask'?'查看回答 · '+v.replies:forum?'查看帖子 · '+v.replies:'参与讨论 · '+v.replies,openTopic,''));
    }
    if(!v.parent&&v.status==='live'&&(manager||forum&&data.admin))actions.append(mutate(v.pinned?'取消置顶':'置顶',v.pinned?'unpin':'pin',v));
    const moderate=data.admin||manager&&v.kind==='talk'&&!v.owner&&!v.steward;
    if(v.status==='pending'&&moderate)actions.append(mutate('通过','approve',v));
    if(question?.own&&!question.solved&&v.kind==='answer'&&v.status==='live'&&!v.own)actions.append(mutate('采纳回答','accept',v,{},true));
    if(moderate||v.own&&!v.best&&!v.solved)actions.append(mutate(v.status==='pending'&&!v.own?'驳回':'下架','hide',v,{},true));
    if(actions.childElementCount)card.append(actions);
    host.append(card);
    if(v.id===question?.id&&!v.solved){
     if(guild||forum)host.append(compose('talk',forum?'回帖':'回复讨论'));
     else if(!v.own&&!v.answered)host.append(compose('answer','回答问题'));
    }
   }
   const pages=row();
   if(offset)pages.append(action('上一页',()=>community(x,mode,thread,offset-15,back),''));
   if(data.more)pages.append(action('下一页',()=>community(x,mode,thread,offset+15,back),''));
   if(pages.childElementCount)host.append(pages);
  }
  interact('read',server,{mode,id:thread?.id,offset,category}).then(render).catch(()=>{if(live())host.replaceChildren(note('暂时无法读取，请稍后重试。'),action('重试',retry))});
 }
 function claimOwner(x){
  pageTitle('申请宗主 · '+x.name);if(!mine.open)mine.showModal();
  const id=viewId;
  if(!token()){loginUI(pane,()=>{if(mine.open)claimOwner(x)});return}
  const target=el('article',undefined,'proof-form');target.append(note('正在读取申请进度…'));pane.append(target);
  function paint(d){
   if(id!==viewId)return;
   const status={pending:'申请已提交，等待管理员审核。',owner:'你是该服认证服主，已拥有宗门管理权限。',approved:'你已是本服宗主，可发布公告、管理讨论和置顶帖子。',rejected:'上次申请未通过，可以补充材料再提交。',revoked:'宗主权限已撤销。可重新申请。',limit:'申请已达上限，请等待审核或稍后再试。'};
   target.replaceChildren();
   if(status[d.status])target.append(el('strong',status[d.status]));
   if(!['draft','rejected'].includes(d.status))return;
   const file=el('input'),preview=el('img'),msg=note(''),pick=action('＋ 选择图片或截图',()=>file.click(),'proof-pick');
   file.type='file';file.accept='image/jpeg,image/png,image/webp,image/heic,image/heif';file.hidden=true;file.setAttribute('aria-label','宗主申请截图');
   preview.alt='待提交的证明截图';preview.hidden=true;
   msg.setAttribute('role','status');
   let jpg='',working=false;
   const reason=el('textarea');reason.rows=3;reason.maxLength=600;reason.placeholder='例如，我长期使用这个服，愿意整理公告和维护讨论秩序。';reason.setAttribute('aria-label','申请理由');
   function canSend(){send.disabled=working||(!jpg&&!reason.value.trim())}
   reason.oninput=canSend;
   const send=action('提交审核',async()=>{
    if(send.disabled||id!==viewId)return;working=true;reason.disabled=true;
    pick.disabled=send.disabled=true;msg.textContent='正在提交…';
    try{paint(await dao('apply_steward',x.catalogKey,JSON.stringify({jpg,reason:reason.value.trim()})))}
    catch{msg.textContent='提交未确认，请重试或重新打开查看进度。';working=reason.disabled=pick.disabled=false;canSend()}
   },'primary');
   send.disabled=true;
   file.onchange=async()=>{
    const chosen=file.files[0];if(!chosen)return;
    file.value='';working=pick.disabled=send.disabled=true;msg.textContent='正在处理图片…';
    try{
     const data=await encodeProof(chosen);if(id!==viewId)return;
     jpg=data.split(',')[1];preview.src=data;preview.hidden=false;
     pick.textContent='重新选择';msg.textContent='请确认图片清晰，敏感信息已遮挡。';
    }catch(e){msg.textContent=e.message+(jpg?' 仍保留上一张图片。':'')}
    finally{working=pick.disabled=false;canSend()}
   };
   const remove=action('移除截图',()=>{jpg='';preview.removeAttribute('src');preview.hidden=true;pick.textContent='＋ 选择图片或截图';msg.textContent='';canSend()});
   remove.hidden=true;const changeFile=file.onchange;
   file.onchange=async()=>{remove.hidden=true;await changeFile();remove.hidden=!jpg};
   target.append(el('strong','文字说明或截图，任选一种'),note('服主、管理员和热心用户均可申请。宗主可管理本服帖子、发布公告和投票，任命后昵称会在宗门展示。'),reason,
    note('请先遮挡密码、令牌、二维码和其他用户信息。'),file,preview,pick,remove,msg,send,note('仅供管理员审核，审核结束后清除说明和截图。'));
  }
  dao('steward',x.catalogKey).then(paint).catch(()=>target.replaceChildren(action('重新读取',()=>claimOwner(x))));
 }
 function switchTo(next){resetFilters();tab=next;home()}
 function userHeader(list,id){
  const stats=el('article',undefined,'ly-id'),avatar=action('',portraits,'ly-avatar'),who=el('div'),name=el('b',identityName||'我的账户'),role=el('em','良友阁');
  const realm=el('span',myLevel,'dao-realm'),daoName=note(''),line=el('div',undefined,'dao-who');
  line.append(realm,role);who.append(name,line,daoName);
  const user=el('div',undefined,'ly-user');
  avatar.setAttribute('aria-label','更换头像');decorate(avatar,portrait);
  user.append(avatar,who,action('设置',()=>switchTo('账户'),'ly-settings'));stats.append(user);
  profile().then(d=>{if(viewId!==id)return;name.textContent=d.name;if(d.admin)role.textContent='尊贵的管理员'}).catch(()=>{if(viewId===id)role.textContent='昵称读取失败'});
  pane.append(stats);
  if(tab!=='全部'){
   stats.classList.add('dao-compact');
   const fold=action('展开修行档案 ↓',()=>{
    const compact=stats.classList.toggle('dao-compact');
    fold.textContent=compact?'展开修行档案 ↓':'收起修行档案 ↑';
    fold.setAttribute('aria-expanded',String(!compact));
    if(!compact&&!stats.querySelector('.dao-body'))achievements(stats,id,list,realm,daoName);
   },'dao-fold');
   fold.setAttribute('aria-expanded','false');stats.append(fold);
  }else achievements(stats,id,list,realm,daoName);
  const nav=el('nav',undefined,'ly-tabs');nav.setAttribute('aria-label','个人洞府分区');
  for(const t of ['全部','收藏','账本','提醒','推荐','评价']){
   const b=action(t==='全部'?'服库':t,()=>switchTo(t),'');
   b.setAttribute('aria-pressed',String(t===tab||(t==='全部'&&['在用','关注'].includes(tab))));nav.append(b);
  }
  pane.append(nav);
  if(tab==='账本'){
   const total=list.reduce((sum,v)=>sum+Math.round((v.cost||0)*100),0)/100;
   pane.append(row(note('累计支出 · 仅自己可见'),el('strong','¥'+total.toFixed(2))));
  }
 }
 function settingsForm(id){
  heading.textContent='账户设置';
  const form=el('form'),label=el('label','公开昵称'),field=el('input'),info=note(''),msg=note(''),save=el('button','保存昵称','primary');
  field.maxLength=40;field.required=true;field.autocomplete='nickname';field.placeholder='输入新昵称';label.append(field);save.type='submit';msg.setAttribute('role','status');
  form.append(info,label,note('1–20 个字符。修改后，已发布的评价与回复将同步更新。'),msg,save);
  pane.append(action('‹ 返回个人中心',()=>switchTo('全部'),'ly-settings'),form);
  profile().then(d=>{if(viewId!==id)return;info.textContent='当前昵称 · '+d.name+(d.admin&&d.custom?'（尊贵的管理员）':'');if(d.custom&&!field.value)field.value=d.name}).catch(()=>{info.textContent='昵称读取失败'});
  field.oninput=()=>{msg.textContent='';field.removeAttribute('aria-invalid')};
  form.onsubmit=async e=>{
   e.preventDefault();if(save.disabled)return;
   save.disabled=true;msg.textContent='正在保存…';
   try{await rename(field.value);if(viewId===id){switchTo('全部');hint.textContent='昵称已更新'}}
   catch(err){msg.textContent=err.message;field.setAttribute('aria-invalid','true');field.focus()}
   finally{save.disabled=false}
  };
 }
 function home(){
  if(tab==='全部'&&mine.open&&!pane.dataset.home)syncJourney();
  pageTitle('个人洞府');pane.dataset.home='1';pendingX=null;
  const list=[...shelf.values()].sort((a,b)=>days(a.due)-days(b.due));
  const id=viewId;
  if(tab!=='账户')userHeader(list,id);
  if(tab==='全部'&&mailTotal)pane.append(action('仙缘提醒 · '+mailTotal+' 条未读 ›',()=>switchTo('提醒')));
  if(tab==='推荐'){recommendations(id,list);return}
  if(tab==='账户'){
   settingsForm(id);pane.append(row(action('更换头像',portraits),action('年度修行报告',()=>annual())));
   const tools=row(action('我的传音',()=>journal('desk')),action('贡献记录',()=>journal('ledger')));pane.append(tools);
   profile().then(d=>{if(id===viewId&&d.admin)tools.append(action('宗主审核',()=>journal('stewards')),action('服主认证审核',()=>journal('claims')),action('社区审核',()=>community(null,'queue')))}).catch(()=>{});
   const local=new Map();
   for(const item of readSaved().favorites.filter(i=>i?.category==='emby')){
    try{const k=new URL(item.url,location.href).searchParams.get('emby');if(k&&k.length<=150&&!shelf.get(k)?.star)local.set(k,{...record({catalogKey:k,name:String(item.title||k).slice(0,240)}),star:true})}catch{}
   }
   if(local.size)pane.append(note('请确认本机收藏属于你。导入后本机副本会保留。'),action('导入本机收藏 · '+local.size,()=>write([...local.values()],false,()=>{home();hint.textContent='导入完成'})));
   else pane.append(note('没有待导入的本机收藏。'));
   loginUI(pane,()=>{if(mine.open)mine.close()});return;
  }
  if(tab==='评价'){
   pane.append(note('正在读取个人评价…'));
   rest('wiki_reviews?select=server_key,body,status,created_at,library,playback,stability,service,updates&order=created_at.desc').then(data=>{
    if(id!==viewId)return;pane.lastChild.remove();
    if(!data.length)pane.append(note('还没有发表过评价。'));
    for(const r of data){const card=el('article'),name=shelf.get(r.server_key)?.title||find(r.server_key)?.x.name||r.server_key;
     card.append(action(name,()=>visit(r.server_key,name)),note(r.created_at.slice(0,10)+' · '+({approved:'已通过',pending:'待审核',rejected:'未通过'}[r.status]||r.status)),el('p',r.body),note('片库 '+r.library+' · 播放 '+r.playback+' · 稳定 '+r.stability+' · 服务 '+r.service+' · 更新 '+r.updates));pane.append(card)}
   }).catch(()=>{if(id===viewId)pane.lastChild.textContent='读取失败，请重新点选评价。'});return;
  }
  renderShelf(list);
 }
 function renderShelf(list){
  const tools=el('div',undefined,'ly-tools'),results=el('div',undefined,'ly-results');
  const query=el('input'),count=note('');
  query.type='search';query.value=shelfQuery;query.placeholder='搜索服务器';
  query.setAttribute('aria-label','搜索个人记录');count.setAttribute('aria-live','polite');
  function select(label,values,current,change){
   const menu=el('select');menu.setAttribute('aria-label',label);
   for(const v of values)menu.add(new Option(v,v));
   menu.value=current;menu.onchange=()=>{change(menu.value);draw()};return menu;
  }
  const stage=select('使用状态',['全部状态',...stages],shelfStage,v=>shelfStage=v);
  const order=select('记录排序',['到期优先','名称排序','支出从高到低'],shelfOrder,v=>shelfOrder=v);
  const title=({'全部':'我的服库','收藏':'我的收藏','在用':'正在使用','关注':'我的关注'})[tab]||tab;
  tools.append(query,order,count,stage);
  if(tab==='在用')stage.remove();
  if(tab==='提醒')mailbox(pane,visit,v=>{mailTotal=v.total;badge()});
  if(tab==='提醒')pane.append(action('宗门动态 · 我关注的服 ›',()=>community(null,'following')),action('传音 · 查看收到的回复 ›',()=>journal('desk')),note('到期前 14 天开始提醒，按北京时间计算。'));
  pane.append(tools,results);
  query.oninput=()=>{shelfQuery=query.value;draw()};
  function draw(){
   const term=shelfQuery.trim().toLowerCase();
   const visible=list.filter(v=>({
    '全部':true,'收藏':v.star,'在用':v.stage===1,'账本':v.cost!=null||v.due,
    '关注':v.watched,'提醒':days(v.due)<=14||updates.has(v.k)
   })[tab]&&(shelfStage==='全部状态'||stages[v.stage]===shelfStage)&&v.title.toLowerCase().includes(term));
   if(shelfOrder==='名称排序')visible.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN',{numeric:true}));
   if(shelfOrder==='支出从高到低')visible.sort((a,b)=>(b.cost??-1)-(a.cost??-1));
   count.textContent=title+' · '+visible.length+' 台';
   results.replaceChildren();
   if(!visible.length){
    const filtered=term||shelfStage!=='全部状态';
    const empty=el('div',undefined,'ly-empty');
    empty.append(note(filtered?'没有符合条件的记录':({
     '收藏':'点档案上的书签，或在服库里点星标收藏。','提醒':'暂无临近到期或待查看的服库记录。','关注':'编辑服库记录，勾选「关注档案变动」。',
     '在用':'把使用状态设为「正在使用」即可在这里查看。','账本':'编辑服库记录，填写支出或到期日。'
    })[tab]||'打开服务器档案，点「加入我的」建立私密服库。'));
    if(filtered)empty.append(action('清除筛选',()=>switchTo(tab)));
    else if(tab!=='全部'&&list.length)empty.append(action('查看服库',()=>switchTo('全部')));
    else empty.append(action('浏览服务器',()=>{mine.close();search.focus()}));
    results.append(empty);return;
   }
   for(const v of visible){
    const card=el('article',undefined,'ly-item'),x=updates.get(v.k)||find(v.k)?.x||{catalogKey:v.k,name:v.title};
    const star=action(v.star?'★':'☆',()=>{
     toggleStar(v,next=>{
      const offset=mine.scrollTop;
      home();hint.textContent=next.star?'已收藏':'已取消收藏';mine.scrollTop=offset;
     });
    },'ly-star');
    star.setAttribute('aria-label',(v.star?'取消收藏 ':'收藏 ')+v.title);star.setAttribute('aria-pressed',String(v.star));
    card.append(row(action(v.title,()=>visit(v.k,v.title)),star,action('编辑',()=>showShelf(x))),
     note([stages[v.stage],v.watched?'已关注':'',v.cost!=null?'¥'+Number(v.cost).toFixed(2):''].filter(Boolean).join(' · ')));
    if(v.due)card.append(el(days(v.due)<=14?'strong':'small',v.due+' · '+dueText(v.due)));
    if(updates.has(v.k))card.append(el('strong',openedSince(v.watched,x)?'开注提醒 · 档案已标注'+x.signup:'档案有更新'+(x.state==='正常运营'&&['开放注册','限时开放'].includes(x.signup)?' · 当前标注'+x.signup:'')),action('标为已读',()=>write([{...v,watched:stamp(x)}],false,home)));
    results.append(card);
   }
  }
  draw();
 }
 // Shared outline glyphs for the header and compact navigation.
 const glyphs={
  home:'M3 10 12 3l9 7v10H15v-6H9v6H3Z',
  forum:'M4 5Q12 1 20 5Q24 11 19 17Q15 20 9 18L4 21l1-5Q1 12 4 5ZM8 9h8M8 13h5',
  ask:'M5 3h13a2 2 0 0 1 2 2v13M5 3a2 2 0 0 1 2 2v13h15q0 3-3 3H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM11 8h5m-5 4h3',
  ranks:'M2 6l5 4 5-7 5 7 5-4-3 11H5ZM6 21h12',
  mine:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
  write:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4'
 };
 function glyph(k){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('ly-glyph');
  path.setAttribute('d',glyphs[k]);svg.append(path);return svg;
 }
 const explore=createExplore({hall,visit,roll:()=>{mine.close();openBoard()},ask:()=>community(),home});
 $('lx-find').onclick=explore.finder;
 $('lx-network').onclick=()=>explore.board(true);
 const dock=el('nav',undefined,'ly-dock');
 function drawDock(){
  for(const [node,k] of [[forumOpen,'forum'],[askButton,'ask'],[reveal,'ranks']]){
   if(!node.querySelector('svg'))node.prepend(glyph(k));
  }
  dock.replaceChildren();dock.setAttribute('aria-label',tr('快捷导航','Shortcuts'));
  for(const [k,label,target] of [['home',tr('首页','Home')],['ranks',tr('天机榜','Ranks'),reveal],['forum',tr('论道','Forum'),forumOpen],['ask',tr('悬赏','Q&A'),askButton],['mine',tr('我的','Me'),entry]]){
   const b=action(label,()=>target?target.click():window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}),'ly-shortcut');
   b.dataset.home=k;b.prepend(glyph(k));b.setAttribute('aria-label',tr('前往','Go to ')+label);
   if(target)b.setAttribute('aria-haspopup','dialog');else b.setAttribute('aria-current','page');
   dock.append(b);
  }
 }
 drawDock();document.body.append(dock);
 startShelf();

 const init=new URL(location.href).searchParams;
 search.value=(init.get('q')||'').slice(0,100);
 syncStatic();
 for(const [k,c] of [['nature',nature],['state',state],['sort',sort],['access',access]]){
  if(init.has(k)&&[...c.options].some(o=>o.value===init.get(k)))c.value=init.get(k);
 }
 if(init.get('stats')==='1')setPressed(stats,true);
 page=Math.max(1,Math.min(Number.parseInt(init.get('page'),10)||1,10000));
 syncSaved();
 const shared=[...new Set(init.getAll('compare').map(catalogKey))];
 if(!requested&&shared.length>=2&&shared.length<=3&&shared.every(k=>k&&k.length<=150&&!/[\u0000-\u001f\u007f]/u.test(k))){
  for(const k of shared)picks.add(k);
  compare();
 }
 if(page===1&&unfiltered()){
  const snapshot=landingPage();
  if(snapshot){cachedAt=snapshot.cachedAt;receive(snapshot)}
 }
 syncFilters();
 // Match the existing slow-connection hint. Late responses still update in place.
 introLimit=setTimeout(finishIntro,3500);
 load();
 if(requested||dialog.open)finishIntro();
 else syncIntro();
 if(requested){
  const key=catalogKey(requested);
  if(key&&key.length<=150)open({x:{catalogKey:key,name:''}});
 }
}
