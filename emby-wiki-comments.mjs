// Email OTP and review gateway. Only a publishable key is shipped to browsers.
import {wikiRead} from './emby-wiki-read.mjs?v=ly50';
const ROOT='https://edojyfbjjicrvexnmqyt.supabase.co',KEY="sb_publishable_rK9tV2NBiPjg33jWigvXJQ_Nmk_EpZe",API=ROOT+'/functions/v1/wiki-comments',STORE='ly-wiki-review-session-v1';
const PREVIEW='__wiki_private_preview__';
let turnstilePromise;
function loadTurnstile(){if(window.turnstile)return Promise.resolve(window.turnstile);if(!turnstilePromise)turnstilePromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=()=>window.turnstile?.ready(()=>resolve(window.turnstile));script.onerror=()=>{turnstilePromise=undefined;reject(Error('人机验证加载失败'))};document.head.append(script)});return turnstilePromise}
const scoreFields=[['stability','线路稳定性'],['library','片库丰富度'],['updates','资源更新速度'],['playback','播放流畅度'],['service','运营与服务']];
const roles={user:'该服用户',owner:'服主自述',admin:'管理自述',editor:'资料整理者'},periods={trial:'刚开始体验',month:'使用1个月以内',quarter:'使用1至3个月',long:'使用3个月以上'};
const statuses={pending:'待审核',approved:'已公开',rejected:'未通过',hidden:'已隐藏'};
let identity=null;
export function profile(){
 const t=token();if(!t)return Promise.reject(Error('请先登录'));
 if(identity?.t===t)return identity.job;
 const job=call('profile').catch(e=>{if(identity?.job===job)identity=null;throw e});
 identity={t,job};return job;
}
export async function rename(nickname){
 const t=token(),data=await call('rename',{nickname});
 if(t!==token())throw Error('登录状态已变化，请重新登录');
 identity={t,job:Promise.resolve(data)};
 window.dispatchEvent(new Event('wiki-renamed'));return data;
}
function author(form){
 const label=p('正在读取账号昵称…');form.append(label);
 profile().then(d=>{label.textContent='发布昵称 · '+d.name}).catch(()=>{label.textContent='将使用账号昵称发布'});
}
let session=null;try{const x=JSON.parse(sessionStorage.getItem(STORE)||'null');if(x?.token&&x.exp>Date.now())session=x;else sessionStorage.removeItem(STORE)}catch{}
function saveSession(value){identity=null;session=value;window.dispatchEvent(new Event('wiki-account'));try{if(value)sessionStorage.setItem(STORE,JSON.stringify(value));else sessionStorage.removeItem(STORE)}catch{}}
function token(){if(session?.exp>Date.now())return session.token;if(session)saveSession(null);return ''}
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n}
function btn(label,fn){const b=node('button',label,'wk-button wk-secondary');b.type='button';b.onclick=fn;return b}
function field(parent,label,input){const wrap=node('label',undefined,'wk-field');wrap.append(node('span',label),input);parent.append(wrap);return input}
function input(type,placeholder,max){const n=node('input');n.type=type;n.placeholder=placeholder;n.maxLength=max;return n}
function select(options,placeholder){const n=node('select');if(placeholder)n.append(Object.assign(node('option',placeholder),{value:''}));for(const [k,v] of Object.entries(options))n.append(Object.assign(node('option',v),{value:k}));return n}
function p(t){return node('p',t,'wk-hint')}
function notice(parent){const n=p('');n.setAttribute('role','status');parent.append(n);return n}
async function req(url,opts={}){const init={...opts,signal:AbortSignal.timeout(15000),cache:'no-store'};const r=await (!opts.method&&url.startsWith(API+'?')?wikiRead(url,init):fetch(url,init));const data=await r.json().catch(()=>({}));if(!r.ok||data.ok===false){const e=new Error(data.error||data.msg||data.message||'请求失败，请稍后重试');e.status=r.status;throw e}return data}
const auth=(path,body,bearer='')=>req(ROOT+'/auth/v1/'+path,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})},body:JSON.stringify(body)});
const feed=(server,offset=0)=>{const url=new URL(API);url.searchParams.set('server',server);url.searchParams.set('offset',String(offset));return req(url.href,{headers:{apikey:KEY}})};
async function call(action,body={}){const t=token();if(!t)throw Error('请先验证邮箱登录');try{return await req(API,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({action,...body})})}catch(e){if(e.status===401)saveSession(null);throw e}}
let otpCooldownStart=0;
function loginUI(host,after){
 const section=node('div',undefined,'wk-form-section');host.append(section);
 if(token()){section.append(p('邮箱已验证 · 当前会话有效'),btn('退出登录',async()=>{const t=token();saveSession(null);try{if(t)await auth('logout?scope=local',{},t)}catch{}after()}));return}
 section.append(p('登录后可同步收藏、管理账本和参与讨论。默认昵称只显示邮箱前两位和 ****@，可在账户设置中修改。'));
 const email=field(section,'邮箱',input('email','QQ / 163 / Outlook / Gmail',254));email.autocomplete='email';
 const otp=field(section,'邮箱验证码',input('text','输入邮件中的完整验证码（6至8位）',8));otp.inputMode='numeric';otp.autocomplete='one-time-code';
 const captcha=node('div');section.append(captcha);const msg=notice(section);let busy=false,last=otpCooldownStart,timer=null,sent='',captchaToken='',captchaRequired=false,configReady=false,widget=null;
 function resetCaptcha(){captchaToken='';if(widget!==null)try{window.turnstile.reset(widget)}catch{}}
 function updateSend(){const remaining=Math.max(0,Math.ceil((last+60000-Date.now())/1000));send.disabled=busy||remaining>0||!configReady||(captchaRequired&&!captchaToken);send.textContent=remaining>0?remaining+' 秒后重新发送':busy?'处理中…':'发送验证码';if(remaining>0&&!timer)timer=setInterval(()=>{if(!section.isConnected||Date.now()>=last+60000){clearInterval(timer);timer=null}if(section.isConnected)updateSend()},250)}
 const send=btn('发送验证码',async()=>{if(busy||!configReady||(captchaRequired&&!captchaToken))return;const value=email.value.trim();if(!email.checkValidity()||!value){msg.textContent='请输入有效邮箱';return}last=Math.max(last,otpCooldownStart);if(Date.now()-last<60000){msg.textContent='请等待倒计时结束后重试';updateSend();return}busy=true;send.disabled=true;try{await auth('otp',{email:value,create_user:true,...(captchaRequired?{gotrue_meta_security:{captcha_token:captchaToken}}:{})});sent=value;last=otpCooldownStart=Date.now();msg.textContent='验证码发送请求已受理，请检查邮件及垃圾邮件文件夹。'}catch(e){msg.textContent='暂未能发送验证码，请稍后再试。'}finally{busy=false;if(captchaRequired)resetCaptcha();updateSend()}});
 const verify=btn('验证并登录',async()=>{if(busy)return;if(email.value.trim()!==sent||!/^\d{6,8}$/.test(otp.value.trim())){msg.textContent='请先发送验证码，并输入邮件中的完整6至8位数字';return}busy=true;verify.disabled=true;try{const data=await auth('verify',{email:sent,token:otp.value.trim(),type:'email'});if(!data.access_token||!data.user?.email_confirmed_at)throw Error('邮箱验证未完成');saveSession({token:data.access_token,exp:Date.now()+Math.min(Number(data.expires_in)||3600,3600)*1000});email.value='';otp.value='';after()}catch(e){msg.textContent='验证失败，请检查验证码是否正确或过期。'}finally{busy=false;verify.disabled=false}});
 section.append(send,verify);updateSend();
 req(API+'?config=1',{headers:{apikey:KEY}}).then(async config=>{if(!section.isConnected)return;captchaRequired=!!config.captchaSiteKey;configReady=true;if(captchaRequired){const ts=await loadTurnstile();if(!section.isConnected)return;widget=ts.render(captcha,{sitekey:config.captchaSiteKey,theme:'auto',callback:t=>{captchaToken=t;updateSend()},'expired-callback':()=>{captchaToken='';updateSend()},'error-callback':()=>{captchaToken='';msg.textContent='人机验证加载异常，请刷新页面重试。';updateSend()}})}updateSend()}).catch(()=>{configReady=false;updateSend();msg.textContent='安全验证配置暂时无法读取，请刷新页面重试。'});
}
// Shared 5-star display, including fractional average scores.
function starDisplay(score){
 const value=Math.max(0,Math.min(5,Number(score)||0));
 const wrap=node('span',undefined,'wk-review-stars');wrap.setAttribute('role','img');wrap.setAttribute('aria-label',value.toFixed(1)+' / 5 星');
 const base=node('span','★★★★★','wk-review-stars-base');base.setAttribute('aria-hidden','true');
 const fill=node('span','★★★★★','wk-review-stars-fill');fill.setAttribute('aria-hidden','true');fill.style.width=(value*20)+'%';wrap.append(base,fill);return wrap;
}
export const seatNames=['炼气','筑基','金丹','元婴','化神'];
export const honorRoll=()=>req(API+'?honors=1',{headers:{apikey:KEY}});
export const setVisibility=visible=>call('honorVisibility',{visible});
export function rankOf({reviews=0,threads=0,answers=0,grantedRealm=null}={}){
 const points=reviews*3+threads+answers*2,steps=[0,3,10,25,60],i=grantedRealm===5?4:steps.filter(n=>points>=n).length-1;
 const badges=[reviews>=1&&'首映之印',reviews>=5&&'全景之眼',threads>=3&&'银幕回响',reviews>=10&&threads>=10&&'金幕勋章',answers>=1&&'传道使者'].filter(Boolean);
 const floor=steps[i],next=steps[i+1],phase=next?['初境','中境','后境'][Math.floor(3*(points-floor)/(next-floor))]:'';
 const title=['听风散人','云岫道长','玄光真人','紫府真君','太初仙尊'][i];
 return {points,badges,granted:grantedRealm===5,index:i,label:seatNames[i]+'期',next,floor,phase,title};
}
export const getMerit=async()=> (await call('merit')).merit;
function showRank(host,m){
 if(!m)return;
 const r=rankOf(m),tag=node('span',r.label+(r.badges.length?'　◆ '+r.badges.at(-1):''),'wk-review-role');
 tag.style.cssText='white-space:normal;overflow-wrap:anywhere;color:inherit';host.append(tag);
 for(const title of (m.medals||[]).slice(0,3))host.append(node('span',title,'wk-review-role lx-worn'));
}
function discussion(article,r,server,refresh){
 if(server===PREVIEW||!(r.thread||r.id))return;
 const block=node('section');block.style.cssText='display:grid;gap:10px;margin-top:10px;min-width:0;overflow-wrap:anywhere';
 const replies=r.replies||[];
 if(replies.length){
  const wrap=node('details');wrap.open=replies.length<=2;
  wrap.append(node('summary','本站回复 · '+replies.length));
  for(const item of replies){
   const part=node('div');part.style.cssText='border-left:2px solid #7d95bb;padding:4px 12px;margin:12px 0';
   part.append(node('strong',item.nickname+' '));if(item.official===true){const seal=node('span','官方回应','wk-review-role');seal.style.color='#ffdb93';part.append(seal)}showRank(part,item.merit);
   part.append(node('p',item.body,'wk-review-body'),p(item.date.slice(0,10)));wrap.append(part);
  }block.append(wrap);
 }
 const host=node('div');let opened=false;
 const toggle=btn('回复',()=>{
  opened=!opened;host.replaceChildren();toggle.textContent=opened?'收起回复':'回复';if(!opened)return;
  if(!token()){loginUI(host,refresh);return}
  const form=node('form',undefined,'wk-form-section');host.append(form);
  author(form);const body=field(form,'回复给 '+r.nickname,node('textarea'));
  body.required=true;body.rows=3;body.maxLength=500;
  const msg=notice(form),send=node('button','提交回复','wk-button');send.type='submit';form.append(send,p('普通账号审核后公开，回复不参与评分。'));
  form.onsubmit=async e=>{
   e.preventDefault();if(send.disabled)return;send.disabled=true;
   try{const res=await call('reply',{...(r.archived?{thread:r.thread}:{id:r.id}),body:body.value.trim()});
    if(res.status==='approved')await refresh();else host.replaceChildren(p('回复已提交，等待审核。'));
   }catch(e){msg.textContent=e.message;send.disabled=false}
  };
 });
 toggle.style.justifySelf='start';block.append(toggle,host);article.append(block);
}
function replyModeration(root){
 const panel=node('details'),list=node('div'),filter=select(statuses),msg=notice(panel);
 panel.prepend(node('summary','回复审核'));filter.value='pending';
 let seq=0;
 async function load(){
  const id=++seq;list.replaceChildren();msg.textContent='读取中…';
  try{
   const data=await call('replyQueue',{status:filter.value});if(id!==seq)return;
   msg.textContent='回复 '+data.items.length+' 条';
   for(const r of data.items){
    const parent=r.wiki_reviews||r.wiki_archive_reviews;
    const card=node('article',undefined,'wk-form-section');
    card.append(node('strong',(parent?.server_key||'')+' · '+r.nickname),p('原评价 · '+(parent?.nickname||'')+'　'+(parent?.body||'').slice(0,160)),node('p',r.body),p(r.created_at.slice(0,10)));
    const act=async status=>{try{await call('reviewReply',{id:r.id,status});await load()}catch(e){msg.textContent=e.message}};
    if(r.status==='pending')card.append(btn('通过回复',()=>act('approved')),btn('拒绝回复',()=>act('rejected')));
    if(r.status==='approved')card.append(btn('隐藏回复',()=>act('hidden')));list.append(card);
   }
  }catch(e){msg.textContent=e.message}
 }
 filter.onchange=load;panel.ontoggle=()=>{if(panel.open)load()};panel.append(filter,btn('刷新回复',load),list);root.append(panel);
}
function showReview(parent,r,{refresh,server}){
 const article=node('article',undefined,'wk-review-card');
 const header=node('div',undefined,'wk-review-card-head');const identity=node('div',undefined,'wk-review-identity');identity.append(node('strong',r.nickname),node('span',r.archived?'历史收录评价':roles[r.relationship]||'用户','wk-review-role'));showRank(identity,r.merit);header.append(identity,node('time',String(r.updated_at||'').slice(0,10),'wk-review-date'));article.append(header);
 if(scoreFields.every(([k])=>Number.isInteger(r[k]))){
  const average=scoreFields.reduce((sum,[k])=>sum+r[k],0)/scoreFields.length;
  const rating=node('div',undefined,'wk-review-card-score');rating.append(starDisplay(average),node('strong',average.toFixed(1)));article.append(rating);
  const details=node('div',undefined,'wk-review-dimensions');for(const [k,label] of scoreFields){const chip=node('span');chip.append(node('span',label),node('b',String(r[k])));details.append(chip)}article.append(details);
 }
 const rawBody=String(r.body||'');
 const archiveTail=/\s*（档案转述；(?:原帖未打星，评分为整理估计，未评价维度(?:以中性3分暂记|按默认4分暂记，并非原作者实际评分)|原帖评分及体验按本站五项换算，未评价维度按默认4分暂记)。）\s*来源：\s*(https?:\/\/[^\s]+)\s*$/;
 const archiveNote=/\s*（历史整理评分；未提及维度默认4分，非原作者逐项评分。）\s*$/;
 const cooperative=r.archived&&/（专业评测·合作）|（合作送测）/.test(rawBody);
 const displayBody=r.archived?rawBody.replace(archiveTail,'').replace(archiveNote,'').replace(/（专业评测·合作）|（合作送测）/g,'（专业评测）').trim():rawBody;
 const body=node('p',displayBody,'wk-review-body');if(r.archived){
  article.append(body,p('资料记录时长 · '+r.usage_period+' · 未经本站验证'+(cooperative?' · 含合作体验':'')));
  discussion(article,r,server,refresh);parent.append(article);return}
 article.append(body,p((periods[r.usage_period]||'使用时长未注明')+' · 身份与时长自述'));
 const msg=notice(article);let busy=false;const helpful=btn('有帮助 · '+(r.helpful||0),async()=>{if(!token()){msg.textContent='请先验证邮箱登录';return}if(busy)return;busy=true;try{await call('vote',{id:r.id,helpful:true});await refresh()}catch(e){msg.textContent=e.message}finally{busy=false}});
 const report=btn('举报',()=>{if(!token()){msg.textContent='请先验证邮箱登录';return}if(article.querySelector('.wk-review-report'))return;const form=node('div',undefined,'wk-review-report');const reason=field(form,'举报原因',node('textarea'));reason.maxLength=500;const send=btn('提交举报',async()=>{if(reason.value.trim().length<3){msg.textContent='请填写举报原因';return}send.disabled=true;try{await call('report',{id:r.id,reason:reason.value});form.remove();msg.textContent='举报已提交，等待管理员处理'}catch(e){msg.textContent=e.message}finally{send.disabled=false}});form.append(send,btn('取消',()=>form.remove()));article.append(form)});
 const actions=node('div',undefined,'wk-review-card-actions');actions.append(helpful,report);article.append(actions);discussion(article,r,server,refresh);parent.append(article);
}
async function reviewForm(host,server,refresh,onSaved){
 let mine;try{mine=(await call('mine',{server})).item}catch(e){host.append(p(e.message));return}
 const form=node('form',undefined,'wk-form-section');form.append(node('h3',mine?'修改我的评价':'发表评价'),p('每个已验证邮箱账户对每个服仅能提交一份评价；普通账号发表或修改后需审核，本站评论管理员可直接公开。身份及使用时长为自行声明，不代表已认证实际使用。'));
 if(mine)form.append(p('当前状态：'+(statuses[mine.status]||mine.status)+(mine.moderation_note?' · '+mine.moderation_note:'')));
 author(form);
 const role=field(form,'你与服务器的关系',select(roles,'请选择'));role.required=true;role.value=mine?.relationship||'user';
 const period=field(form,'使用时长',select(periods,'请选择'));period.required=true;period.value=mine?.usage_period||'';
 const ratings=node('fieldset',undefined,'wk-review-score-form');ratings.append(node('legend','体验评分'),p('轻点星星，1 星最低，5 星最高。'));
 const controls=new Map();
 for(const [k,label] of scoreFields){
  const row=node('div',undefined,'wk-review-star-row');const caption=node('span',label,'wk-review-star-caption');
  const group=node('div',undefined,'wk-review-star-input');group.setAttribute('role','radiogroup');group.setAttribute('aria-label',label+'评分');
  const current=node('span','—','wk-review-star-value');current.setAttribute('aria-live','polite');
  const options=[];const value=Number(mine?.[k])||0;
  function sync(){const selected=options.find(o=>o.radio.checked);const n=selected?Number(selected.radio.value):0;current.textContent=n?n+'.0':'—';for(const o of options)o.choice.classList.toggle('is-lit',Number(o.radio.value)<=n);updateAverage()}
  for(let i=1;i<=5;i++){
   const choice=node('label',undefined,'wk-review-star-choice');const radio=node('input');radio.type='radio';radio.name='rating-'+k;radio.value=String(i);radio.required=true;radio.checked=value===i;radio.setAttribute('aria-label',label+' '+i+' 星');const glyph=node('span','★');glyph.setAttribute('aria-hidden','true');choice.append(radio,glyph);group.append(choice);options.push({radio,choice});radio.addEventListener('change',sync);
  }
  controls.set(k,{get value(){return options.find(o=>o.radio.checked)?.radio.value||''}});row.append(caption,group,current);ratings.append(row);
  for(const o of options)o.choice.classList.toggle('is-lit',Number(o.radio.value)<=value);current.textContent=value?value+'.0':'—';
 }
 const average=node('div',undefined,'wk-review-form-average');const averageValue=node('strong','—');average.append(node('span','已验证用户评分'),averageValue);
 function updateAverage(){const vals=[...controls.values()].map(n=>Number(n.value));averageValue.textContent=vals.length===5&&vals.every(n=>n>=1)?(vals.reduce((a,b)=>a+b,0)/5).toFixed(1)+' / 5':'— / 5'}
 ratings.append(average);updateAverage();form.append(ratings);
 const body=field(form,'真实体验',node('textarea'));body.required=true;body.minLength=10;body.maxLength=1500;body.rows=4;body.value=mine?.body||'';
 const msg=notice(form);const submit=node('button','提交评价','wk-button');submit.type='submit';form.append(submit);
 form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;try{const result=await call('submit',{server,score_scale:5,relationship:role.value,usage_period:period.value,body:body.value.trim(),scores:Object.fromEntries([...controls].map(([k,n])=>[k,Number(n.value)]))});msg.textContent=result.status==='approved'?'评价已公开':'已提交，审核通过后才公开';if(onSaved)await onSaved(msg.textContent);else await refresh()}catch(e){msg.textContent=e.message}finally{submit.disabled=false}};
 if(mine&&mine.status!=='hidden')form.append(btn('撤回我的评价',async()=>{if(!confirm('确认撤回这份评价？'))return;try{await call('withdraw',{server});await refresh()}catch(e){msg.textContent=e.message}}));host.append(form);
}
export async function fetchWikiSummary(){const data=await req(API+'?ratings=1',{headers:{apikey:KEY}});return {ratings:data.ratings||{},alerts:data.alerts||{}}}
// Preserve the response shape used by other pages and cached clients.
export async function fetchRatingDirectory(){return (await fetchWikiSummary()).ratings}
export function mountComments(server,{preview=false,onRating}={}){
 const root=node('section',undefined,'wk-profile-section');root.classList.add('wk-community');root.append(p('正在读取社区评价…'));
 let version=0,composeOpen=preview,lastMessage='';
 async function refresh(){
  const turn=++version;try{
   const data=preview?await call('previewFeed'):await feed(server);if(turn!==version)return;
   const history=data.history;
   const verified=data.rating_count?{score:Number(data.scores.overall),count:Number(data.rating_count)}:null;
   onRating?.(data.enabled&&(verified||history)?{score:(verified||history).score,count:(verified||history).count,verified:!!verified,history:history&&{score:history.score,count:history.count}}:null);
   if(!data.enabled){root.hidden=true;return}root.hidden=false;root.replaceChildren();
   const heading=node('div',undefined,'wk-review-heading');const title=node('h3',preview?'管理员私有测试区':'社区评价');title.append(node('span',String((data.review_count||0)+(history?.count||0)),'wk-review-count'));
   const composer=node('div',undefined,'wk-review-composer');composer.hidden=!composeOpen;
   let initialized=false;function prepare(){if(initialized)return;initialized=true;if(token())reviewForm(composer,server,refresh,async message=>{lastMessage=message;composeOpen=false;await refresh()});else if(!preview)loginUI(composer,refresh)}
   const write=btn(composeOpen?'收起评价':'写评价',()=>{composeOpen=!composeOpen;composer.hidden=!composeOpen;write.textContent=composeOpen?'收起评价':'写评价';write.setAttribute('aria-expanded',String(composeOpen));if(composeOpen)prepare();if(composeOpen)composer.scrollIntoView({block:'nearest',behavior:'smooth'})});write.classList.add('wk-review-write');write.setAttribute('aria-expanded',String(composeOpen));heading.append(title,write);root.append(heading);
   if(verified||!history){
   const overview=node('div',undefined,'wk-rating-overview');const total=node('div',undefined,'wk-rating-total');
   total.append(node('span','综合体验'),node('strong',data.scores?Number(data.scores.overall).toFixed(1):'—'),starDisplay(data.scores?.overall||0),node('small',data.rating_count+' 人评分 · 满分 5'));overview.append(total);
   const bars=node('div',undefined,'wk-rating-bars');for(const [k,label] of scoreFields){const row=node('div',undefined,'wk-rating-row');const meter=node('progress');meter.max=5;meter.value=data.scores?Number(data.scores[k]):0;meter.setAttribute('aria-label',label);row.append(node('span',label),meter,node('b',data.scores?Number(data.scores[k]).toFixed(1):'—'));bars.append(row)}overview.append(bars);root.append(overview);
   if(Array.isArray(data.distribution)&&data.distribution.length===5){const distribution=node('details',undefined,'wk-review-distribution');distribution.append(node('summary','已验证用户星级分布'));const bars=node('div',undefined,'wk-rating-bars');for(let i=5;i>=1;i--){const n=Number(data.distribution[i-1])||0;const row=node('div',undefined,'wk-rating-row');const meter=node('progress');meter.max=Math.max(1,data.rating_count);meter.value=n;meter.setAttribute('aria-label',i+'星 '+n+'人');row.append(node('span',i+' 星'),meter,node('b',String(n)));bars.append(row)}distribution.append(bars,p('按每条评价的综合分四舍五入归入星级。'));root.append(distribution)}

   }
   if(!preview&&data.trend?.length>1){
    const trend=node('details',undefined,'wk-review-distribution');
    trend.append(node('summary','月度评分趋势 · '+data.trend.length+' 个月'),p('按当前公开评价的最近更新时间分组，展示最近 12 个有评价的月份，不含历史收录。'));
    for(const v of data.trend){
     const line=node('div'),bar=node('progress');line.style.cssText='display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;margin:9px 0;font-size:13px';
     bar.max=5;bar.value=v.score;bar.style.cssText='width:100%;min-width:0;accent-color:#e5c288';bar.setAttribute('aria-label',v.month+' 均分');
     line.append(node('span',v.month),bar,node('span',Number(v.score).toFixed(1)+' 分 · '+v.n+' 人'));trend.append(line);
    }
    root.append(trend);
   }
   if(history){
    const summary=node('div',undefined,'wk-review-card');
    summary.append(node('strong','历史评分 ★ '+history.score.toFixed(1)+' / 5 · '+history.count+' 条'),p('历史评价为公开反馈及档案资料整理，评分为参考估分（未提及维度默认4分），非原作者逐项打分；不计入本站已验证用户评分。'));
    root.append(summary);
   }
   if(lastMessage){const msg=p(lastMessage);msg.setAttribute('role','status');msg.classList.add('wk-review-success');root.append(msg)}
   root.append(composer);
   if(composeOpen)prepare();
   if(turn!==version)return;
   const list=node('div',undefined,'wk-review-list');root.append(list);for(const r of data.items||[])showReview(list,r,{refresh,server});if(history)for(const r of history.items)showReview(list,{...r,archived:true},{refresh,server});
   if(!data.items?.length&&!history)list.append(node('p','暂无公开评价，欢迎分享你的真实体验。','wk-community-empty'));
   let offset=(data.items||[]).length;if(!preview&&offset<data.review_count){const more=btn('查看更多评价',async()=>{more.disabled=true;try{const next=await feed(server,offset);for(const r of next.items||[])showReview(list,r,{refresh,server});offset+=(next.items||[]).length;more.hidden=offset>=next.review_count||!(next.items||[]).length}catch{more.textContent='加载失败，点击重试'}finally{more.disabled=false}});root.append(more)}
   if(!preview&&token()){const panel=node('details',undefined,'wk-community-login');panel.append(node('summary','账户设置'));root.append(panel);loginUI(panel,refresh)}
   root.append(node('p',preview?'此处仅管理员可访问，测试内容不会出现在正式服务器档案。':'评价身份与使用时长为自述；普通账号审核后公开，本站评论管理员免审。','wk-review-footnote'));
  }catch(e){if(turn===version){root.hidden=false;root.replaceChildren(p(preview?'测试区暂不可用：'+e.message:'社区评价暂时无法加载'),btn('重新加载',refresh))}}
 }
 refresh();return root;
}
export function mountCommentModeration(root){
 async function render(){root.replaceChildren(node('h2','Emby Wiki 评论审核'),p('独立邮箱管理员登录。仅获得评论管理权限的账户可以审核；原有投稿审核不受影响。'));loginUI(root,render);if(!token())return;
 replyModeration(root);
 const status=select(statuses);const results=node('div'),msg=notice(root);
 const load=async()=>{results.replaceChildren();msg.textContent='正在读取评价…';try{const data=await call('moderationList',{status:status.value});if(!root.querySelector('[data-wiki-preview]')){const panel=node('div');panel.dataset.wikiPreview='1';const open=btn('打开私有评论测试区',()=>{const existing=panel.querySelector('section');if(existing)existing.remove();panel.append(mountComments(PREVIEW,{preview:true}))});panel.append(open);root.append(panel)}msg.textContent='评价 '+data.items.length+' 条 · 待处理举报 '+data.reports.length+' 条';
 for(const r of data.items){const card=node('article',undefined,'wk-form-section');card.append(node('strong',(r.server_key===PREVIEW?'私有测试（不会公开）':r.server_key)+' · '+r.nickname),p((roles[r.relationship]||'')+' · '+(periods[r.usage_period]||'')+' · '+String(r.updated_at).slice(0,10)),node('p',r.body));if(scoreFields.every(([k])=>Number.isInteger(r[k])))card.append(p(scoreFields.map(([k,label])=>label+' '+r[k]).join(' · ')));
 const note=field(card,'审核备注（选填）',node('textarea'));note.maxLength=500;const act=async s=>{try{await call('moderate',{id:r.id,status:s,note:note.value,updated_at:r.updated_at});await load()}catch(e){msg.textContent=e.message}};if(r.status==='pending')card.append(btn('通过并公开',()=>act('approved')),btn('拒绝',()=>act('rejected')));if(r.status==='approved')card.append(btn('隐藏评论',()=>act('hidden')));results.append(card)}
 if(!data.items.length)results.append(p('暂无该状态评价'));for(const r of data.reports){const item=node('article',undefined,'wk-form-section');item.append(node('strong','举报 · '+r.review_id),p(r.reason));for(const [s,label] of [['resolved','标记已处理'],['dismissed','驳回举报']])item.append(btn(label,async()=>{try{await call('resolveReport',{id:r.review_id,status:s});await load()}catch(e){msg.textContent=e.message}}));results.append(item)}
 }catch(e){msg.textContent=e.message}};root.append(status,btn('刷新评价',load),results);status.onchange=load;await load()}
 render();
}

export {ROOT,KEY,token,loginUI};
export const sessionExpiry=()=>session?.exp||0;
