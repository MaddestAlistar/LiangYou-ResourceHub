import {getFeature} from './emby-wiki-gateway.mjs?v=ly50';
import {ROOT,KEY,token} from './emby-wiki-comments.mjs?v=ly50';

export const regions='北京 天津 河北 山西 内蒙古 辽宁 吉林 黑龙江 上海 江苏 浙江 安徽 福建 江西 山东 河南 湖北 湖南 广东 广西 海南 重庆 四川 贵州 云南 西藏 陕西 甘肃 青海 宁夏 新疆 香港 澳门 台湾 海外'.split(' ');
const providers=['电信','联通','移动','其他'];
const methods=['直连','其他方式'];
const families=['IPv4','IPv6'];
export const extraChoices=[
 ['region','所在地区',regions],['ip','网络协议',families],['route','连接方式',methods],
 ['peak','使用时段',['晚高峰','其他时段']],['rate','片源码率',['20 Mbps 以下','20–50 Mbps','50–100 Mbps','100 Mbps 以上']],
 ['start','起播耗时',['2 秒内','2–5 秒','5 秒以上']],['seek','拖动等待',['2 秒内','2–5 秒','5 秒以上']]
];
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const btn=(label,handler,cls='')=>{const b=node('button',label,cls);b.type='button';b.onclick=handler;return b};
const info=t=>node('small',t,'lx-detail');
const fmt=n=>Number(n).toLocaleString('zh-CN');
const day=t=>!t?'':String(t).length===10?t:new Date(t).toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
const cap=(a,b)=>{const n=node('div',null,'lx-top');n.append(a,b);return n};
function menu(host,label,opts,first='',value=''){
 const block=node('label',null,'lx-field'),s=node('select');
 block.append(node('span',label),s);s.setAttribute('aria-label',label);
 if(first)s.add(new Option(first,''));
 for(const item of opts){const [v,t]=Array.isArray(item)?item:[item,item];s.add(new Option(t,v))}
 if(value)s.value=value;host.append(block);return s;
}
export async function fellow(op,p={}){
 const t=token();if(!t)throw Error('请先登录');
 const res=await fetch(ROOT+'/rest/v1/rpc/wiki_fellow',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(op==='receipt'?2300:12000),body:JSON.stringify({op,p})});
 if(!res.ok||t!==token())throw Error('同步失败，请重试');return res.json();
}
const kinds=[
 ['score','口碑榜','站内评分与历史参考分开排名。按同类均分折算 5 份样本，保留原始评分。'],
 ['views','人气榜','按查看详情的独立网络标识去重，共享网络可能合并统计。至少 3 个标识上榜。'],
 ['stars','收藏榜','统计当前仍然收藏的账号，至少 3 人展示。时间筛选按新增收藏计算。'],
 ['rising','飙升榜','本期与上一等长周期相比，新增独立访问量。两期均需至少 3 个独立网络标识。'],
 ['stable','稳定榜','每人采用最近一次播放反馈。按流畅比例加权排序，最低 3 人。'],
 ['library','片库榜','仅比较不含多版本的数据。近期榜按已知统计日期筛选，录入日期不代替统计日期。'],
 ['community','公益榜','仅限正常运营的公益服，按口碑榜规则排序。']
];
function itemRow(v,position,main,caption,go){
 const b=btn('',()=>go(v.key,v.name),'lx-rank-row');
 const left=node('span',null,'lx-title'),right=node('span',null,'lx-num');
 left.append(node('b',v.name),info(v.nature+' · '+v.reg));right.append(node('strong',main),info(caption));
 b.append(node('em',String(position).padStart(2,'0')),left,right);return b;
}
const preferenceKey='liangyou-emby:finder:1',recentKey='liangyou-emby:visits:1';
function readLocal(key){
 try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
function saveLocal(key,value){
 try{
  if(value)localStorage.setItem(key,JSON.stringify(value));else localStorage.removeItem(key);
  return true;
 }catch{return false}
}
function visitState(){
 const {items,paused}=readLocal(recentKey);
 const since=Date.now()-7*86400000;
 const recent=Array.isArray(items)?items.filter(v=>v&&typeof v.k==='string'&&v.k&&v.k.length<=150&&
  typeof v.name==='string'&&v.name.length<=180&&Number.isSafeInteger(v.at)&&v.at>=since&&v.at<=Date.now()).slice(0,12):[];
 if(Array.isArray(items)&&items.length!==recent.length)saveLocal(recentKey,{paused:!!paused,items:recent});
 return {paused:!!paused,items:recent};
}
export function rememberVisit({catalogKey:k,name}){
 const {paused,items}=visitState();
 if(!paused)saveLocal(recentKey,{items:[{k,name,at:Date.now()},...items.filter(v=>v.k!==k)].slice(0,12)});
}
export function recentPanel(hall,visit,language){
 const tr=(zh,en)=>language==='en'?en:zh;
 const host=hall(tr('足迹阁 · 最近浏览','Recently viewed'));host.classList.add('lx');
 function paint(){
  const state=visitState();
  const change=next=>{if(saveLocal(recentKey,next))paint();else host.append(info(tr('此浏览器未允许本机存储。','Device storage is unavailable.')))};
  const clear=btn(tr('清空足迹','Clear history'),()=>change({...state,items:[]}));
  clear.disabled=!state.items.length;
  const pause=btn(state.paused?tr('恢复记录','Resume history'):tr('暂停记录','Pause history'),()=>change({...state,paused:!state.paused}));
  host.replaceChildren(info(tr('仅保存在本机，最多显示近 7 天的 12 台服务器。共用设备可暂停或清空。','On this device only. Up to 12 servers from the past 7 days.')),cap(pause,clear));
  if(!state.items.length)host.append(info(tr('还没有浏览记录。','No recent servers.')));
  for(const v of state.items){
   const line=btn('',()=>visit(v.k,v.name),'lx-event');
   const date=new Date(v.at).toLocaleDateString(language==='en'?'en-US':'zh-CN',{month:'short',day:'numeric'});
   line.append(info(date),node('span',v.name));host.append(line);
  }
 }
 paint();
}
function restore(controls,prefs,keys){
 for(const k of keys)if([...controls[k].options].some(o=>o.value===prefs[k]))controls[k].value=prefs[k];
}
export function createExplore({hall,visit,roll,ask,profile,home}){
 function board(network=false){
  const host=hall(network?'灵网图谱':'天机榜');
  host.classList.add('lx');
  const intro=node('div',null,'lx-intro');
  const lead=node('div');lead.append(node('b',network?'看看同地区的播放体验':'服务器排行'),info(network?'由用户自愿反馈，未采集精确位置':'仅包含正常运营档案'));
  intro.append(lead,btn(network?'天机榜 ›':'良友仙榜 ›',()=>network?board():roll(),'lx-gold'));host.append(intro);
  const group=node('div',null,'lx-tabs'),top=node('div',null,'lx-grid'),controls=node('div',null,'lx-grid');
  const out=node('div',null,'lx-results'),tip=info('');out.setAttribute('aria-live','polite');
  const data=Object.create(null);
  let kind=network?'network':'score',seq=0,offset=0;
  const days=menu(top,'统计范围',[['0','全部时间'],['7','近 7 天'],['30','近 30 天']],'',network?'30':'0');
  const unit=menu(top,'片库项目',[['movies','电影'],['series','剧集']]);
  const toMap=btn('灵网图谱 ›',()=>board(true),'lx-link');top.append(toMap);
  if(network){
   for(const [k,label,opts] of [['region','地区',regions],['isp','运营商',providers],['ip','网络协议',families],['route','连接方式',methods]])data[k]=menu(controls,label,opts,'全部');
   restore(data,readLocal(preferenceKey),['region','isp']);
  }else for(const [id,title] of kinds){
   const b=btn(title,()=>{kind=id;refresh()});b.dataset.kind=id;group.append(b);
  }
  async function refresh(skip=0){
   const run=++seq;offset=skip;
   for(const b of group.children)b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
   unit.parentElement.hidden=kind!=='library';toMap.hidden=kind==='library'||network;
   days.options[0].disabled=kind==='rising';if(kind==='rising'&&days.value==='0')days.value='7';
   const q={kind,days:days.value,metric:unit.value,offset};
   for(const k in data)q[k]=data[k].value;
   const score=kind==='score'||kind==='community';
   tip.textContent=network?'按所选条件统计，每服至少 3 人。流畅包含秒开和流畅，每个账号每服只取最后一次有效反馈。':
    kinds.find(v=>v[0]===kind)[2]+(score?(days.value==='0'?' 优先列出站内评价，其后为历史参考。':' 近期仅统计站内评价。'):'');
   out.replaceChildren(info('正在整理数据…'));
   try{
    const r=await getFeature('ranks',q);
    if(run!==seq||!host.isConnected)return;
    out.replaceChildren();
    if(!r.rows.length){
     const empty=node('div',null,'lx-empty');
     empty.append(node('b',network||kind==='stable'?'还没有满 3 人的反馈':'当前范围暂无上榜记录'),
      info(network?'打开服务器档案，进入天机阁即可反馈。也可以放宽地区或网络条件。':score?'切到全部时间可查看历史参考。':'符合条件的数据会自动出现在这里。'));
     if(days.value!=='0'&&kind!=='rising')empty.append(btn('查看全部时间',()=>{days.value='0';refresh()}));
     if(network)empty.append(btn('清除网络条件',()=>{Object.values(data).forEach(s=>s.value='');refresh()}));
     out.append(empty);return;
    }
    for(const [i,v] of r.rows.entries()){
     const line=score?['★ '+v.value.toFixed(1),(v.verified?'站内':'历史')+' '+v.count+' 条 · 加权 '+v.weight.toFixed(2)]:
      kind==='network'||kind==='stable'?[v.value+'% 流畅',v.good+' / '+v.count+' 人 · '+day(v.date)]:
      kind==='library'?[fmt(v.value)+' 部',(v.recorded?'录入 ':'统计 ')+(day(v.date)||'日期不详')]:
      kind==='rising'?['+'+fmt(v.value),v.previous+' → '+v.views]:
      [fmt(v.value),kind==='views'?'独立访问':'人收藏'];
     out.append(itemRow(v,i+offset+1,...line,visit));
    }
    if(r.total>12){
     const next=btn('下一页',()=>refresh(offset+12)),prev=btn('上一页',()=>refresh(offset-12));
     prev.disabled=offset===0;next.disabled=offset+12>=r.total;
     const bar=cap(prev,next);bar.insertBefore(info((offset/12+1)+' / '+Math.ceil(r.total/12)),next);out.append(bar);
    }
   }catch{if(run===seq)out.replaceChildren(info('榜单暂时无法读取'),btn('重试',()=>refresh(skip)))}
  }
  host.append(group,top,controls,tip,out);top.onchange=controls.onchange=()=>refresh();refresh();
 }
 function finder(){
  const host=hall('寻仙阁 · 智能选服');host.classList.add('lx');
  const intro=node('div',null,'lx-intro'),form=node('form'),grid=node('div',null,'lx-grid'),out=node('div',null,'lx-results');
  const txt=node('div');txt.append(node('b','找一台适合你的服'),info('按档案和近 30 天的反馈匹配，最多推荐 5 台。'));
  intro.append(txt);host.append(intro,form,out);out.setAttribute('aria-live','polite');
  const f={
   nature:menu(grid,'服务器类型',['公益服','公费服','机场服'],'不限'),
   budget:menu(grid,'每月预算',[['0','标明免费'],['10','≤ 10 元'],['20','≤ 20 元'],['40','≤ 40 元'],['80','≤ 80 元']],'不限'),
   region:menu(grid,'使用地区',regions,'不限'),
   isp:menu(grid,'运营商',providers,'不限'),
   device:menu(grid,'常用设备',['Apple TV','iPhone','iPad','Android','车机','电视','电脑'],'不限'),
   streams:menu(grid,'同时播放',[['2','至少 2 路'],['3','至少 3 路'],['4','至少 4 路']],'不限'),
   quality:menu(grid,'画质',['4K','1080P','杜比视界','HDR10','REMUX'],'不限'),
   content:menu(grid,'内容偏好',['电影','电视剧','动漫','综艺','纪录片','短剧','体育','音乐','演唱会'],'不限')
  };
  const opt=node('label',null,'lx-check'),cb=node('input');cb.type='checkbox';opt.append(cb,'只看档案标注开放注册');
  const prefs=readLocal(preferenceKey);
  const remember=node('label',null,'lx-check'),check=node('input'),message=info('');
  check.type='checkbox';check.checked=prefs.save===true;
  remember.append(check,'在本机记住条件，灵网图谱沿用地区和运营商');
  function forget(){message.textContent=saveLocal(preferenceKey,null)?'已清除本机偏好':'无法清除本机偏好'}
  check.onchange=()=>{if(!check.checked)forget();else message.textContent='下次匹配时保存'};
  if(check.checked){restore(f,prefs,Object.keys(f));cb.checked=prefs.open==='1'}
  const go=btn('开始匹配',null,'primary');go.type='submit';
  const reset=btn('重置',()=>{form.reset();out.replaceChildren()});
  const tools=cap(reset,go);form.append(grid,opt,remember,message,info('选择预算或并发数后，仅匹配已写明对应条件的档案。地区、网络和设备用于排序与提示。推荐中跳过名称标有 🔞 的档案。'),tools);
  let seq=0;
  form.oninput=()=>{seq++;go.disabled=false;out.replaceChildren()};form.onreset=()=>{seq++;go.disabled=false;forget()};
  form.onsubmit=async e=>{
   e.preventDefault();const id=++seq;go.disabled=true;out.replaceChildren(info('正在匹配正常运营的档案…'));
   const q={open:cb.checked?'1':'0'};for(const k in f)q[k]=f[k].value;
   try{
    if(check.checked)message.textContent=saveLocal(preferenceKey,{save:true,...q})?'偏好已保存在本机':'本机存储不可用，仍可匹配';
    const result=await getFeature('match',q);
    if(id!==seq||!out.isConnected)return;
    out.replaceChildren(node('strong',result.total?'符合条件 '+result.total+' 台 · 推荐 '+result.rows.length+' 台':'没有满足全部条件的档案'));
    if(result.coverage&&q.budget)out.append(info('正常运营 '+result.coverage.active+' 台中，'+result.coverage.priced+' 台有明确的免费或月均收费信息。其余档案未纳入预算筛选。'));
    if(!result.rows.length)out.append(info('试试放宽预算、并发或画质限制。不会把未标价的档案当作免费。'));
    for(const [i,v] of result.rows.entries()){
     const a=itemRow(v,i+1,v.count?'★ '+v.score.toFixed(1):'查看 ›',v.count?(v.verified?'站内 ':'历史 ')+v.count+' 条':'暂无评分',visit);
     const why=node('div',null,'lx-why');why.append(node('span',v.why.join(' · ')));
     if(v.cautions.length)why.append(info(v.cautions.join(' · ')));
     a.append(why);out.append(a);
    }
    out.scrollIntoView({block:'nearest'});
   }catch{if(id===seq)out.replaceChildren(info('暂时无法匹配，请稍后再试。'))}finally{if(id===seq)go.disabled=false}
  };
 }
 function feed(host){
  const panel=node('details',null,'lx-feed'),b=node('summary','全站动态 · 系统汇总'),box=node('div',null,'lx');
  panel.append(b,box);host.append(panel);
  async function show(){
   box.replaceChildren(info('正在读取动态…'));
   try{
    const [r,hot]=await Promise.all([getFeature('feed'),getFeature('ranks',{days:7,kind:'views'}).catch(()=>null)]);
    box.replaceChildren();
    for(const v of (hot?.rows||[]).slice(0,3))box.append(itemRow(v,'↑',fmt(v.value),'本周独立访问',visit));
    for(const v of r.rows){
     const t=btn('',()=>v.kind==='ask'?ask():visit(v.key,v.name,v.kind==='review'),'lx-event');
     t.append(info(day(v.date)),node('span',v.name+' · '+v.label));box.append(t);
    }
    if(!box.childElementCount)box.append(info('还没有可展示的更新。'));
   }catch{box.replaceChildren(btn('重新读取动态',show))}
  }
  panel.ontoggle=()=>{if(panel.open&&!box.childElementCount)show()};
 }
 function timeline(x){
  const box=node('details',null,'lx-feed lx-timeline'),out=node('div',null,'lx');
  box.append(node('summary','档案时间轴'),out);
  async function show(){
   out.replaceChildren(info('正在读取…'));
   try{
    const data=await getFeature('history',{key:x.catalogKey});
    out.replaceChildren(info('仅记录可核实的日期和启用后的档案变化，记录日期不代表开服日期。'));
    const records=[...data.events];
    if(x.submissionDate)records.push({t:x.submissionDate,labels:['投稿']});
    if(x.statsDate)records.push({t:x.statsDate,labels:[x.ownerStatsActive?'片库数据录入':'片库统计']});
    if(x.archiveProfile?.date)records.push({t:x.archiveProfile.date,labels:['参考资料核实']});
    if(x.archiveProfile?.previousSeriesDate)records.push({t:x.archiveProfile.previousSeriesDate,labels:['历史剧集 '+fmt(x.archiveProfile.previousSeries)+' 部']});
    for(const v of records.sort((a,b)=>Date.parse(b.t)-Date.parse(a.t))){
     const line=node('div',null,'lx-event'),lib=v.detail?.library,desc=node('span',v.labels.join(' · '));
     if(v.detail?.note)desc.append(info(v.detail.note));
     if(lib)desc.append(info([lib.movies>=0?'电影 '+fmt(lib.movies):'',lib.series>=0?'剧集 '+fmt(lib.series):'',lib.method].filter(Boolean).join(' · ')));
     line.append(info(day(v.t)),desc);out.append(line);
    }
    if(!records.length)out.append(info('暂无可核实的历史日期。'));
   }catch{out.replaceChildren(btn('重新读取时间轴',show))}
  }
  box.ontoggle=()=>{if(box.open&&!out.childElementCount)show()};return box;
 }
 return {board,finder,feed,timeline};
}

const goalList=[
 ['初入仙途',1,'首次登录'],['百服见闻',100,'浏览不同档案'],['品鉴宗师',20,'公开评价不同服'],
 ['天机密探',30,'提交有效反馈'],['典籍修复师',10,'纠错获采纳'],['开山鼻祖',1,'首次投稿通过'],
 ['一方宗主',1,'认证成为宗主'],['岁月长河',365,'注册天数']
];
export function medalsPanel(host){
 const main=node('details',null,'lx-feed'),inside=node('div',null,'lx'),head=node('summary','佩戴成就 · 最多 3 枚');
 main.append(head,inside);host.append(main);
 async function show(){
  inside.replaceChildren(info('读取成就…'));
  try{
   const d=await fellow('medals'),selected=new Set(d.worn);
   inside.replaceChildren(info('佩戴后在公开评价和回复的昵称旁显示。浏览、投稿、纠错和反馈从新版本上线后登录使用时累计，同一服每天计一次反馈。'));
   const choices=node('div',null,'lx-grid'),notice=info(''),save=btn('保存佩戴',async()=>{
    save.disabled=true;notice.textContent='正在同步…';
    try{
     await fellow('wear',{titles:[...selected]});notice.textContent='已保存，下次打开评价时生效。';
    }catch{notice.textContent='未保存，请稍后重试。'}finally{save.disabled=false}
   },'primary');
   for(const [title,limit,desc] of goalList){
    const earned=d.won.includes(title);
    const b=btn('',()=>{
     if(selected.has(title))selected.delete(title);
     else if(selected.size<3)selected.add(title);
     else{notice.textContent='最多佩戴 3 枚，请先取下一枚。';return}
     b.setAttribute('aria-pressed',String(selected.has(title)));notice.textContent='已选 '+selected.size+' 枚，保存后生效。';
    },'lx-medal');
    b.setAttribute('aria-pressed',String(selected.has(title)));b.disabled=!earned;
    b.append(node('b',title),info(desc+' · '+(earned?'已解锁':(d.stats[title]||0)+'/'+limit)));choices.append(b);
   }
   inside.append(choices,notice,save);
  }catch{inside.replaceChildren(btn('重新读取成就',show))}
 }
 main.ontoggle=()=>{if(main.open&&!inside.childElementCount)show()};
}
export function mailbox(host,visit,update){
 const box=node('div',null,'lx lx-notices');host.append(box);
 async function show(until){
  box.replaceChildren(info('正在同步关注动态…'));
  try{
   const r=await fellow(until?'seen':'mail',until?{until}:{});update(r);
   box.replaceChildren();
   if(!r.total){box.append(info('关注的服暂无新提醒。注册、价格、线路、公告和多人异常反馈会显示在这里。'));return}
   box.append(cap(node('b','仙缘提醒 · '+r.total),btn('全部标为已读',()=>show(r.until))));
   for(const v of r.items){
    const line=btn('',()=>visit(v.k,v.title),'lx-event');line.append(info(day(v.t)),node('span',v.title+' · '+v.label));box.append(line);
   }
   if(r.total>r.items.length)box.append(info('仅展示最新 30 条。'));
  }catch{box.replaceChildren(btn('重试同步提醒',()=>show()))}
 }
 show();
}

