import {getFeature} from './emby-wiki-gateway.mjs?v=ly50';
const hues=['#74E3CD','#FFC982','#BAABFF'];
const axes=['线路稳定','片库丰富','资源更新','播放流畅','运营服务'];
const create=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const compact=n=>Number.isSafeInteger(n)?n.toLocaleString('zh-CN'):'—';
function type(c,t,x,y,size,col='#eaf5ff',align='center',w=1100){
 c.fillStyle=col;c.textAlign=align;c.font='600 '+size+'px system-ui,"PingFang SC","Microsoft Yahei",sans-serif';c.textBaseline='middle';c.fillText(t,x,y,w);
}
function radar(c,cx,cy,R,series){
 const point=(i,r)=>[cx+Math.sin(i*Math.PI*.4)*r,cy-Math.cos(i*Math.PI*.4)*r];
 function ring(nums,stroke,fill,width){
  c.beginPath();nums.forEach((n,i)=>i?c.lineTo(...point(i,R*n/5)):c.moveTo(...point(i,R*n/5)));c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  c.lineWidth=width;c.strokeStyle=stroke;c.stroke();
 }
 for(let i=1;i<=5;i++)ring(Array(5).fill(i),'#375169',null,2);
 for(let i=0;i<5;i++){
  c.beginPath();c.moveTo(cx,cy);c.lineTo(...point(i,R));c.stroke();
  const [x,y]=point(i,R+51);type(c,axes[i],x,y,30,'#c5d7e9');
 }
 series.forEach((d,j)=>{
  if(!Array.isArray(d)||d.length!==5||!d.every(Number.isFinite))return;
  ring(d,hues[j],hues[j]+'20',5);
  d.forEach((n,i)=>{c.beginPath();c.arc(...point(i,R*n/5),7,0,2*Math.PI);c.fillStyle=hues[j];c.fill()});
 });
}
function poster(rows,data,kind,ratings){
 const canvas=create('canvas');canvas.width=1080;canvas.height=1440;
 const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,930,1440);
 g.addColorStop(0,'#17364c');g.addColorStop(.58,'#0b172a');g.addColorStop(1,'#192744');c.fillStyle=g;c.fillRect(0,0,1080,1440);
 type(c,'良友科技    /    EMBY WIKI',64,72,27,'#99DFD7','left');
 type(c,'服务器对比',64,158,66,'#FFF1D8','left');
 type(c,kind==='verified'?'站内评分':'历史参考评分',1016,161,32,'#ffdd9c','right');
 const series=rows.map(({x})=>data[x.catalogKey]?.[kind]);
 if(series.some(Boolean)){
  radar(c,540,492,230,series);
 }else{
  type(c,'暂无同口径的五维评分',540,421,38);
  type(c,'仅展示档案中已有的片库和并发数据',540,486,28,'#c1d3e6');
 }
 let y=795;
 const tab=[['电影',r=>compact(r.counts.movies.value)],['剧集',r=>compact(r.counts.series.value)],['同时播放',r=>compact(r.x.archiveProfile?.streams)],['评分',r=>{
  const rating=ratings.get(r.x.catalogKey);const a=kind==='verified'?(rating?.verified?rating:null):rating?.history;
  return a?('★ '+a.score.toFixed(1)+' · '+a.count+'条'):'—';
 }],['统计口径',r=>r.counts.movies.method||r.counts.series.method||'—'],['资料日期',r=>r.x.statsDate||'—']];
 const cols=810/rows.length;
 rows.forEach((r,i)=>type(c,r.x.name,212+cols*(i+.5),y,36,hues[i],'center',cols-15));
 for(const [name,get] of tab){
  y+=74;c.beginPath();c.strokeStyle='#58738a88';c.lineWidth=1;c.moveTo(60,y-38);c.lineTo(1020,y-38);c.stroke();
  type(c,name,62,y,27,'#adc6dc','left',143);rows.forEach((r,i)=>type(c,get(r),212+cols*(i+.5),y,31,'#f5f6fe','center',cols-16));
 }
 type(c,'横线表示资料缺失。统计时间及多版本口径可能不同。',62,1322,25,'#bcccdc','left');
 type(c,'良友科技  ·  服务器档案与社区评价',62,1377,25,'#8cd4ce','left');
 type(c,new Date().toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'}),1016,1377,25,'#8cd4ce','right');
 return canvas;
}
export function improveCompare({rows,table,wrap,ratings}){
 const panel=create('section',null,'lx lx-compare'),tools=create('div',null,'lx-top'),diff=create('button','只看差异'),save=create('button','生成对比海报'),msg=create('small','正在读取五维评分…','lx-detail'),chart=create('div'),output=create('div');
 diff.type=save.type='button';diff.setAttribute('aria-pressed','false');
 tools.append(diff,save);panel.append(tools,msg,chart,output);wrap.before(panel);
 let data={},kind='history',only=false;
 const tbody=table.tBodies[0];
 function toggle(){
  diff.textContent=only?'查看全部':'只看差异';diff.setAttribute('aria-pressed',String(only));
  for(const row of tbody.rows)row.hidden=only&&new Set([...row.cells].slice(1).map(c=>c.textContent.trim())).size===1;
 }
 diff.onclick=()=>{only=!only;toggle()};
 const add=(label,fn)=>{
  const values=rows.map(r=>fn(r.x.catalogKey));if(!values.some(Boolean))return;
  const row=tbody.insertRow(),th=create('th',label);th.scope='row';row.append(th);
  for(const s of values)row.append(create('td',s||'—'));
  return row;
 };
 function updateScores(){
  for(const row of tbody.querySelectorAll('[data-score]'))row.remove();
  for(const [mode,label] of [['verified','站内评分'],['history','历史参考']]){
   const row=add(label,k=>{
    const r=ratings.get(k),a=mode==='verified'?(r?.verified!==false?r:null):r?.history;
    return a?'★ '+a.score.toFixed(1)+' · '+a.count+' 条':'';
   });
   if(row)row.dataset.score=mode;
  }
  toggle();
 }
 wrap.addEventListener('wiki-ratings',updateScores);updateScores();
 function paint(){
  const nums=rows.map(r=>data[r.x.catalogKey]?.[kind]);chart.replaceChildren();output.replaceChildren();
  if(!nums.some(Boolean)){msg.textContent='暂无五维评分，仍可对比档案资料。';return}
  const tabs=create('div',null,'lx-tabs');
  for(const [k,t] of [['verified','站内评价'],['history','历史参考']]){
   const b=create('button',t);b.type='button';b.setAttribute('aria-pressed',String(kind===k));
   b.disabled=!rows.some(r=>data[r.x.catalogKey]?.[k]);b.onclick=()=>{kind=k;paint()};tabs.append(b);
  }
  msg.textContent=kind==='history'?'历史评分来自整理估分，未提及的项目按 4 分计。':'仅统计本站公开评价。';
  const canvas=create('canvas');canvas.width=940;canvas.height=625;canvas.className='lx-radar';
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','五维对比，满分 5 分');
  radar(canvas.getContext('2d'),470,345,262,nums);
  const legend=create('div',null,'lx-legend');
  rows.forEach((r,i)=>{const label=create('span',r.x.name+(nums[i]?'':' · 暂缺'));label.style.color=hues[i];legend.append(label)});
  chart.append(tabs,canvas,legend);
  for(const row of [...tbody.querySelectorAll('[data-axis]')])row.remove();
  axes.forEach((label,i)=>{add(label,k=>data[k]?.[kind]?.[i]?.toFixed(1));tbody.lastElementChild.dataset.axis='1'});
  toggle();
 }
 save.onclick=()=>{
  const image=poster(rows,data,kind,ratings),link=create('a','保存原图'),preview=create('img');link.download='LiangYou-PK.png';link.href=preview.src=image.toDataURL('image/png');
  preview.alt='服务器对比海报';const close=create('button','收起海报');close.type='button';close.onclick=()=>output.replaceChildren();
  const bar=create('div',null,'lx-top');bar.append(link,create('small','也可长按保存'),close);output.replaceChildren(bar,preview);output.style.scrollMarginTop='88px';
  const focusPreview=()=>{if(preview.isConnected)output.scrollIntoView({block:'start'})};
  if(preview.complete)focusPreview();else preview.onload=focusPreview;
 };
 save.disabled=true;
 getFeature('compare',{ids:JSON.stringify(rows.map(r=>r.x.catalogKey))}).then(d=>{
  if(!panel.isConnected)return;data=d.data||{};
  add('24 小时流畅',k=>data[k]?.n?data[k].good+' / '+data[k].n+' 人':'');
  if(rows.some(r=>data[r.x.catalogKey]?.verified))kind='verified';
  paint();toggle();
 }).catch(()=>{msg.textContent='五维评分暂未加载，基础对比仍可使用。'}).finally(()=>{save.disabled=false});
}

