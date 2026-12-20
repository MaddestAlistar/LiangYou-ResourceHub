// Administrator-only aggregate traffic monitor. No raw IPs or automatic identity claims.
const key=document.getElementById('key'),catalog=document.getElementById('wiki-catalog-admin');
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
if(key&&catalog){
 const root=node('section',null,'panel wiki');root.id='wiki-access-monitor';root.setAttribute('aria-label','Wiki 异常访问监控');
 const h=node('header',null,'wk-head'),heading=node('div');
 heading.append(node('p','LIANGYOU · WIKI SECURITY','wk-eyebrow'),node('h2','Wiki 异常访问监控'),node('p','过去 24 小时的档案接口请求、限流与拒绝记录。拒绝访问不代表已确认爬虫，访客编号仅用于识别重复异常行为。','wk-hint'));
 const refresh=node('button','读取 / 刷新','wk-button wk-secondary');refresh.type='button';h.append(heading,refresh);
 const message=node('p','请输入上方管理员密钥后读取监控。','wk-hint');message.setAttribute('role','status');
 const body=node('div');root.append(h,message,body);catalog.after(root);
 const modeLabels={directory:'兼容目录',page:'分页 / 筛选',profile:'单个档案',search:'关键词搜索',unknown:'其他'};
 const outcomeLabels={allowed:'正常返回',rate_limited:'频率限制',profile_limited:'连续档案限制',origin_denied:'来源拒绝',error:'服务异常'};
 const fmt=v=>Number(v||0).toLocaleString('zh-CN');
 const date=v=>new Date(v).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false});
 function table(title,columns,rows){
  const group=node('section',null,'wk-form-section');group.append(node('h3',title));
  if(!rows.length){group.append(node('p','暂无记录','wk-hint'));return group}
  const wrap=node('div',null,'wk-table-wrap'),t=node('table',null,'wk-table'),tr=t.createTHead().insertRow();for(const c of columns)tr.append(node('th',c));
  const tb=t.createTBody();for(const row of rows){const tr=tb.insertRow();for(const cell of row)tr.append(node('td',String(cell??'—')))}
  wrap.append(t);group.append(wrap);return group;
 }
 async function load(){
  if(key.value.length<24){message.textContent='请先输入有效管理员密钥。';return}
  refresh.disabled=true;message.textContent='正在读取脱敏统计…';
  try{
   const response=await fetch('https://edojyfbjjicrvexnmqyt.supabase.co/functions/v1/wiki-catalog?mode=monitor',{headers:{'X-Admin-Key':key.value},cache:'no-store',signal:AbortSignal.timeout(25000)});
   const data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||'监控暂不可用');
   const totals=data.totals||[],sum=names=>totals.filter(x=>names.includes(x.outcome)).reduce((n,x)=>n+Number(x.hits||0),0);
   const summary=node('div',null,'wk-overview');for(const [label,n] of [['正常返回',sum(['allowed'])],['访问拦截',sum(['rate_limited','profile_limited','origin_denied'])],['服务异常',sum(['error'])]]){
    const tile=node('div',null,'wk-overview-tile');tile.append(node('span',label),node('strong',fmt(n)));summary.append(tile)}
   body.replaceChildren(summary,table('接口请求统计',['接口','结果','次数'],totals.map(x=>[modeLabels[x.mode]||x.mode,outcomeLabels[x.outcome]||x.outcome,fmt(x.hits)])),
    table('重复限流访客（匿名编号）',['访客编号','接口','限制次数','最近记录'],(data.visitors||[]).map(x=>[x.visitor,modeLabels[x.mode]||x.mode,fmt(x.hits),date(x.last_seen)])),
    table('每小时趋势（北京时间）',['时间','正常','拦截'],(data.hourly||[]).map(x=>[date(x.hour),fmt(x.allowed),fmt(x.blocked)])));
   message.textContent='统计窗口：近 24 小时 · 最近读取 '+date(new Date())+'。未显示原始 IP、密钥或档案正文。';
  }catch(e){message.textContent=e.message||'读取失败，请稍后重试。'}finally{refresh.disabled=false}
 }
 refresh.onclick=load;
}
