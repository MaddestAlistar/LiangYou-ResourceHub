// Email OTP and review gateway. Only a publishable key is shipped to browsers.
const ROOT='https://edojyfbjjicrvexnmqyt.supabase.co',KEY="sb_publishable_rK9tV2NBiPjg33jWigvXJQ_Nmk_EpZe",API=ROOT+'/functions/v1/wiki-comments',STORE='ly-wiki-review-session-v1';
const PREVIEW='__wiki_private_preview__';
let turnstilePromise;
function loadTurnstile(){if(window.turnstile)return Promise.resolve(window.turnstile);if(!turnstilePromise)turnstilePromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=()=>window.turnstile?.ready(()=>resolve(window.turnstile));script.onerror=()=>{turnstilePromise=undefined;reject(Error('人机验证加载失败'))};document.head.append(script)});return turnstilePromise}
const scoreFields=[['stability','线路稳定性'],['library','片库丰富度'],['updates','资源更新速度'],['playback','播放流畅度'],['service','运营与服务']];
const roles={user:'普通用户',owner:'腐竹本人',admin:'管理员',editor:'资料整理者'},periods={trial:'刚开始体验',month:'使用1个月以内',quarter:'使用1至3个月',long:'使用3个月以上'};
const statuses={pending:'待审核',approved:'已公开',rejected:'未通过',hidden:'已隐藏'};
let session=null;try{const x=JSON.parse(sessionStorage.getItem(STORE)||'null');if(x?.token&&x.exp>Date.now())session=x;else sessionStorage.removeItem(STORE)}catch{}
function saveSession(value){session=value;try{if(value)sessionStorage.setItem(STORE,JSON.stringify(value));else sessionStorage.removeItem(STORE)}catch{}}
function token(){if(session?.exp>Date.now())return session.token;if(session)saveSession(null);return ''}
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n}
function btn(label,fn){const b=node('button',label,'wk-button wk-secondary');b.type='button';b.onclick=fn;return b}
function field(parent,label,input){const wrap=node('label',undefined,'wk-field');wrap.append(node('span',label),input);parent.append(wrap);return input}
function input(type,placeholder,max){const n=node('input');n.type=type;n.placeholder=placeholder;n.maxLength=max;return n}
function select(options,placeholder){const n=node('select');if(placeholder)n.append(Object.assign(node('option',placeholder),{value:''}));for(const [k,v] of Object.entries(options))n.append(Object.assign(node('option',v),{value:k}));return n}
function p(t){return node('p',t,'wk-hint')}
function notice(parent){const n=p('');n.setAttribute('role','status');parent.append(n);return n}
async function req(url,opts={}){const r=await fetch(url,{...opts,signal:AbortSignal.timeout(15000),cache:'no-store'});const data=await r.json().catch(()=>({}));if(!r.ok||data.ok===false){const e=new Error(data.error||data.msg||data.message||'请求失败，请稍后重试');e.status=r.status;throw e}return data}
const auth=(path,body,bearer='')=>req(ROOT+'/auth/v1/'+path,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})},body:JSON.stringify(body)});
const feed=(server,offset=0)=>{const url=new URL(API);url.searchParams.set('server',server);url.searchParams.set('offset',String(offset));return req(url.href,{headers:{apikey:KEY}})};
async function call(action,body={}){const t=token();if(!t)throw Error('请先验证邮箱登录');try{return await req(API,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({action,...body})})}catch(e){if(e.status===401)saveSession(null);throw e}}
function loginUI(host,after){
 const section=node('div',undefined,'wk-form-section');host.append(section);
 if(token()){section.append(p('邮箱已验证 · 当前会话有效'),btn('退出登录',async()=>{const t=token();saveSession(null);try{if(t)await auth('logout?scope=local',{},t)}catch{}after()}));return}
 section.append(p('浏览无需登录。发表评价、点赞、举报时需验证邮箱；邮箱不会公开展示。若未收到验证码，请检查垃圾邮件文件夹。'));
 const email=field(section,'邮箱',input('email','QQ / 163 / Outlook / Gmail',254));email.autocomplete='email';
 const otp=field(section,'邮箱验证码',input('text','输入邮件中的完整验证码（6至8位）',8));otp.inputMode='numeric';otp.autocomplete='one-time-code';
 const captcha=node('div');section.append(captcha);const msg=notice(section);let busy=false,last=0,sent='',captchaToken='',captchaRequired=false,configReady=false,widget=null;
 function resetCaptcha(){captchaToken='';if(widget!==null)try{window.turnstile.reset(widget)}catch{}}
 function updateSend(){send.disabled=busy||!configReady||(captchaRequired&&!captchaToken)}
 const send=btn('发送验证码',async()=>{if(busy||!configReady||(captchaRequired&&!captchaToken))return;const value=email.value.trim();if(!email.checkValidity()||!value){msg.textContent='请输入有效邮箱';return}if(Date.now()-last<60000){msg.textContent='请在60秒后重试';return}busy=true;send.disabled=true;try{await auth('otp',{email:value,create_user:true,...(captchaRequired?{gotrue_meta_security:{captcha_token:captchaToken}}:{})});sent=value;last=Date.now();msg.textContent='验证码发送请求已受理，请检查邮件及垃圾邮件文件夹。'}catch(e){msg.textContent='暂未能发送验证码，请稍后再试。'}finally{busy=false;if(captchaRequired)resetCaptcha();updateSend()}});
 const verify=btn('验证并登录',async()=>{if(busy)return;if(email.value.trim()!==sent||!/^\d{6,8}$/.test(otp.value.trim())){msg.textContent='请先发送验证码，并输入邮件中的完整6至8位数字';return}busy=true;verify.disabled=true;try{const data=await auth('verify',{email:sent,token:otp.value.trim(),type:'email'});if(!data.access_token||!data.user?.email_confirmed_at)throw Error('邮箱验证未完成');saveSession({token:data.access_token,exp:Date.now()+Math.min(Number(data.expires_in)||3600,3600)*1000});email.value='';otp.value='';after()}catch(e){msg.textContent='验证失败，请检查验证码是否正确或过期。'}finally{busy=false;verify.disabled=false}});
 section.append(send,verify);updateSend();
 req(API+'?config=1',{headers:{apikey:KEY}}).then(async config=>{if(!section.isConnected)return;captchaRequired=!!config.captchaSiteKey;configReady=true;if(captchaRequired){const ts=await loadTurnstile();if(!section.isConnected)return;widget=ts.render(captcha,{sitekey:config.captchaSiteKey,theme:'auto',callback:t=>{captchaToken=t;updateSend()},'expired-callback':()=>{captchaToken='';updateSend()},'error-callback':()=>{captchaToken='';msg.textContent='人机验证加载异常，请刷新页面重试。';updateSend()}})}updateSend()}).catch(()=>{configReady=false;updateSend();msg.textContent='安全验证配置暂时无法读取，请刷新页面重试。'});
}
function showReview(parent,r,{refresh,server}){
 const article=node('article',undefined,'wk-form-section');article.append(node('strong',r.nickname),p((roles[r.relationship]||'用户')+'（自述） · '+(periods[r.usage_period]||'使用时长未注明')+' · '+String(r.updated_at||'').slice(0,10)));
 if(r.relationship==='user'){const parts=scoreFields.map(([k,label])=>label+' '+r[k]);article.append(p(parts.join(' · ')))}
 const body=node('p',r.body);body.style.whiteSpace='pre-wrap';body.style.overflowWrap='anywhere';article.append(body);
 const msg=notice(article);let busy=false;const helpful=btn('有帮助 · '+(r.helpful||0),async()=>{if(!token()){msg.textContent='请先验证邮箱登录';return}if(busy)return;busy=true;try{await call('vote',{id:r.id,helpful:true});await refresh()}catch(e){msg.textContent=e.message}finally{busy=false}});
 const report=btn('举报',()=>{if(!token()){msg.textContent='请先验证邮箱登录';return}if(article.querySelector('.wk-review-report'))return;const form=node('div',undefined,'wk-review-report');const reason=field(form,'举报原因',node('textarea'));reason.maxLength=500;const send=btn('提交举报',async()=>{if(reason.value.trim().length<3){msg.textContent='请填写举报原因';return}send.disabled=true;try{await call('report',{id:r.id,reason:reason.value});form.remove();msg.textContent='举报已提交，等待管理员处理'}catch(e){msg.textContent=e.message}finally{send.disabled=false}});form.append(send,btn('取消',()=>form.remove()));article.append(form)});
 article.append(helpful,report);parent.append(article);
}
async function reviewForm(host,server,refresh){
 let mine;try{mine=(await call('mine',{server})).item}catch(e){host.append(p(e.message));return}
 const form=node('form',undefined,'wk-form-section');form.append(node('h3',mine?'修改我的评价':'发表评价'),p('每个已验证邮箱账户对每个服仅能提交一份评价；普通账号发表或修改后需审核，本站评论管理员可直接公开。身份及使用时长为自行声明，不代表已认证实际使用。'));
 if(mine)form.append(p('当前状态：'+(statuses[mine.status]||mine.status)+(mine.moderation_note?' · '+mine.moderation_note:'')));
 const nick=field(form,'昵称',input('text','请输入昵称（不要填邮箱）',40));nick.required=true;nick.value=mine?.nickname||'';
 const role=field(form,'你与服务器的关系',select(roles,'请选择'));role.required=true;role.value=mine?.relationship||'user';
 const period=field(form,'使用时长',select(periods,'请选择'));period.required=true;period.value=mine?.usage_period||'';
 const ratings=node('fieldset',undefined,'wk-review-score-form');ratings.append(node('legend','体验评分（满分 10 分）'),p('请为以下五项体验逐一选择 1 至 10 分。'));
 const controls=new Map();
 for(const [k,label] of scoreFields){
  const row=node('label',undefined,'wk-review-score-row');const caption=node('span',label);
  const meter=node('progress');meter.max=10;meter.setAttribute('aria-hidden','true');
  const n=select(Object.fromEntries(Array.from({length:10},(_,i)=>[String(i+1),String(i+1)+' 分'])),'未评分');
  n.setAttribute('aria-label',label+'评分');n.value=mine?.[k]==null?'':String(mine[k]);
  const sync=()=>{meter.value=Number(n.value)||0};n.addEventListener('change',sync);sync();
  row.append(caption,meter,n);ratings.append(row);controls.set(k,n);
 }
 form.append(ratings);
 const roleHint=p('服务器管理员、腐竹和资料整理者可以发表说明，但不计入综合评分。');
 function showRatings(){const visible=role.value==='user';ratings.hidden=!visible;for(const n of controls.values()){n.disabled=!visible;n.required=visible}roleHint.textContent=visible?'请按真实使用体验评分；本站评论管理员不影响普通用户身份选择。':'当前身份仅发表说明，不计入综合评分。如你是实际使用者，可按真实身份选择普通用户进行评分。'}
 role.onchange=showRatings;showRatings();form.append(roleHint);
 const body=field(form,'真实体验',node('textarea'));body.required=true;body.minLength=10;body.maxLength=1500;body.rows=4;body.value=mine?.body||'';
 const msg=notice(form);const submit=node('button','提交评价','wk-button');submit.type='submit';form.append(submit);
 form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;try{const result=await call('submit',{server,nickname:nick.value.trim(),relationship:role.value,usage_period:period.value,body:body.value.trim(),scores:Object.fromEntries([...controls].map(([k,n])=>[k,Number(n.value)]))});msg.textContent=result.status==='approved'?'评价已公开':'已提交，审核通过后才公开';await refresh()}catch(e){msg.textContent=e.message}finally{submit.disabled=false}};
 if(mine&&mine.status!=='hidden')form.append(btn('撤回我的评价',async()=>{if(!confirm('确认撤回这份评价？'))return;try{await call('withdraw',{server});await refresh()}catch(e){msg.textContent=e.message}}));host.append(form);
}
export function mountComments(server,{preview=false}={}){
 const root=node('section',undefined,'wk-profile-section');root.hidden=false;root.classList.add('wk-community');root.append(p('正在读取社区评价…'));
 let version=0;async function refresh(){const turn=++version;try{const data=preview?await call('previewFeed'):await feed(server);if(turn!==version)return;if(!data.enabled){root.hidden=true;return}
 root.hidden=false;root.replaceChildren(node('h3',preview?'管理员私有测试区':'社区评价'),p(preview?'此处仅管理员可访问，测试内容不会出现在正式服务器档案。':'邮箱已验证不代表已核实片库使用经历。普通账号评论经审核后公开，本站评论管理员免审。'));
 root.append(p(data.rating_count+' 人评分 · '+data.review_count+' 条公开评价'));
 const overview=node('div',undefined,'wk-rating-overview');const total=node('div',undefined,'wk-rating-total');total.append(node('span','综合体验'),node('strong',data.scores?Number(data.scores.overall).toFixed(1):'—'),node('small','满分 10 · '+data.rating_count+' 人评分'));overview.append(total);const bars=node('div',undefined,'wk-rating-bars');for(const [k,label] of scoreFields){const row=node('div',undefined,'wk-rating-row');const meter=node('progress');meter.max=10;meter.value=data.scores?Number(data.scores[k]):0;meter.setAttribute('aria-label',label);row.append(node('span',label),meter,node('b',data.scores?Number(data.scores[k]).toFixed(1):'—'));bars.append(row)}overview.append(bars);root.append(overview);
 const list=node('div');root.append(list);for(const r of data.items||[])showReview(list,r,{refresh,server});if(!data.items?.length)list.append(node('p','暂无公开评价，欢迎分享你的真实体验。','wk-community-empty'));
 let offset=(data.items||[]).length;if(!preview&&offset<data.review_count){const more=btn('查看更多评价',async()=>{more.disabled=true;try{const next=await feed(server,offset);for(const r of next.items||[])showReview(list,r,{refresh,server});offset+=(next.items||[]).length;more.hidden=offset>=next.review_count||!(next.items||[]).length}catch{more.textContent='加载失败，点击重试'}finally{more.disabled=false}});root.append(more)}
 if(!preview){const panel=node('details',undefined,'wk-community-login');panel.append(node('summary',token()?'账户设置':'登录并发表评价'));root.append(panel);loginUI(panel,refresh)}if(token())await reviewForm(root,server,refresh);
 }catch(e){if(turn===version){root.hidden=false;root.replaceChildren(p(preview?'测试区暂不可用：'+e.message:'社区评价暂时无法加载'),btn('重新加载',refresh))}}}
 refresh();return root;
}
export function mountCommentModeration(root){
 async function render(){root.replaceChildren(node('h2','Emby Wiki 评论审核'),p('独立邮箱管理员登录。仅获得评论管理权限的账户可以审核；原有投稿审核不受影响。'));loginUI(root,render);if(!token())return;
 const status=select(statuses);const results=node('div'),msg=notice(root);
 const load=async()=>{results.replaceChildren();msg.textContent='正在读取评价…';try{const data=await call('moderationList',{status:status.value});if(!root.querySelector('[data-wiki-preview]')){const panel=node('div');panel.dataset.wikiPreview='1';const open=btn('打开私有评论测试区',()=>{const existing=panel.querySelector('section');if(existing)existing.remove();panel.append(mountComments(PREVIEW,{preview:true}))});panel.append(open);root.append(panel)}msg.textContent='评价 '+data.items.length+' 条 · 待处理举报 '+data.reports.length+' 条';
 for(const r of data.items){const card=node('article',undefined,'wk-form-section');card.append(node('strong',(r.server_key===PREVIEW?'私有测试（不会公开）':r.server_key)+' · '+r.nickname),p((roles[r.relationship]||'')+' · '+(periods[r.usage_period]||'')+' · '+String(r.updated_at).slice(0,10)),node('p',r.body));if(r.relationship==='user')card.append(p(scoreFields.map(([k,label])=>label+' '+r[k]).join(' · ')));
 const note=field(card,'审核备注（选填）',node('textarea'));note.maxLength=500;const act=async s=>{try{await call('moderate',{id:r.id,status:s,note:note.value,updated_at:r.updated_at});await load()}catch(e){msg.textContent=e.message}};if(r.status==='pending')card.append(btn('通过并公开',()=>act('approved')),btn('拒绝',()=>act('rejected')));if(r.status==='approved')card.append(btn('隐藏评论',()=>act('hidden')));results.append(card)}
 if(!data.items.length)results.append(p('暂无该状态评价'));for(const r of data.reports){const item=node('article',undefined,'wk-form-section');item.append(node('strong','举报 · '+r.review_id),p(r.reason));for(const [s,label] of [['resolved','标记已处理'],['dismissed','驳回举报']])item.append(btn(label,async()=>{try{await call('resolveReport',{id:r.review_id,status:s});await load()}catch(e){msg.textContent=e.message}}));results.append(item)}
 }catch(e){msg.textContent=e.message}};root.append(status,btn('刷新评价',load),results);status.onchange=load;await load()}
 render();
}
