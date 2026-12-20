import {privateWikiGithub} from './wiki-private-store.mjs';
import {inspectImage} from '../icon-image.mjs';
import {catalogKey,validateCatalogPatch,safeCorrectionAvatar} from '../emby-wiki-overrides.mjs';
import {validateChanges,mergeCorrection,same} from '../emby-wiki-correction.mjs';
import {photo} from './emby-wiki.mjs';
import {ROLES,chinaDate} from '../emby-wiki-schema.mjs';
const PATH='emby-wiki/catalog-overrides.json';
const response=(data,status,origin)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':origin,'Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const encode=s=>{let a='';const b=new TextEncoder().encode(s);for(let i=0;i<b.length;i+=8192)a+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(a)};
const decode=s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/\s/g,'')),x=>x.charCodeAt(0)));
export async function serveCatalogOverrides(request,env,{origin='',allowed='https://maddestalistar.github.io',fetcher=fetch}={}){
 const path=new URL(request.url).pathname,admin=path==='/emby-wiki-catalog-admin',correction=path==='/emby-wiki-correction',cors=admin||correction?(origin===allowed?origin:'null'):'*';
 const reply=(data,status=200)=>response(data,status,cors);
 if(admin){if(origin!==allowed)return reply({error:'Origin not allowed'},403);const key=request.headers.get('X-Admin-Key')||'';if(!env.ADMIN_KEY||key.length<24||key!==env.ADMIN_KEY)return reply({error:'管理员密钥错误'},401)}
 if(correction&&origin!==allowed)return reply({error:'Origin not allowed'},403);
 if(!(correction?['POST']:['GET',...(admin?['POST']:[])]).includes(request.method))return reply({error:'Method not allowed'},405);
 if(!env.GITHUB_TOKEN||!env.REVIEW_REPO)return reply({error:'档案修订服务未配置'},503);
 const legacy=(path,opts={})=>fetcher('https://api.github.com/repos/'+env.REVIEW_REPO+'/'+path,{...opts,headers:{Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'LiangYou-Wiki-Catalog','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(20000)});
 const gh=privateWikiGithub(env,fetcher,legacy);
 async function load(){
  const r=await gh('contents/'+PATH);
  if(r.status===404)return {sha:null,items:[],corrections:[]};
  if(!r.ok)throw Error('读取管理员修订失败');
  let f=await r.json();const sha=f.sha;
  if(f.encoding!=='base64'){const blob=await gh('git/blobs/'+sha);if(!blob.ok)throw Error('读取管理员修订失败');f=await blob.json()}
  const data=JSON.parse(decode(f.content));if(data.schema!==1||!Array.isArray(data.items)||data.items.length>1000)throw Error('管理员修订数据异常');
  return {sha,items:data.items,corrections:Array.isArray(data.corrections)?data.corrections:[]};
 }
 try{
  if(request.method==='GET'){const {items,corrections}=await load();return reply({ok:true,items,...(admin?{corrections:corrections.map(({clientTag,...r})=>r)}:{})})}
  // Administrator correction approvals use the same atomic store as manual edits.
  async function readBody(){
   const limit=660000;
   if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>limit)throw Error('请求格式无效或内容过大');
   const reader=request.body?.getReader();if(!reader)throw Error('请求内容为空');let length=0,parts=[];
   while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>limit){await reader.cancel();throw Error('修订内容过大')}parts.push(value)}
   const bytes=new Uint8Array(length);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.byteLength}return JSON.parse(new TextDecoder().decode(bytes));
  }
  const validKey=k=>typeof k==='string'&&k.length>0&&k.length<=150&&catalogKey(k)===k&&!/[\u0000-\u001f]/.test(k);
  async function store(sha,items,corrections,message){
   return gh('contents/'+PATH,{method:'PUT',body:JSON.stringify({message,content:encode(JSON.stringify({schema:1,items,corrections},null,2)+'\n'),...(sha?{sha}:{})})});
  }
  if(correction)return await handleCorrection();
  async function handleCorrection(){
   let body,changes,before,reason,nickname,role,clientTag,evidence='',evidenceHash='',evidenceImageUrl='',avatar='',avatarHash='',avatarUrl='',avatarBefore='';
   try{body=await readBody();if(!/^correction-[a-f0-9-]{36}$/.test(body.id)||!validKey(body.key)||typeof body.sourceId!=='string'||body.sourceId.length>150||!Number.isInteger(body.version)||body.version<0||body.confirm!==true)throw Error('纠错请求无效');
    avatar=photo(body.avatarData,'新头像');if(avatar){inspectImage(Uint8Array.from(atob(avatar),x=>x.charCodeAt(0)),'avatar.jpg');avatarBefore=body.avatarBefore||'';if(avatarBefore&&!safeCorrectionAvatar(avatarBefore))throw Error('原头像地址无效');avatarHash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(avatar))),n=>n.toString(16).padStart(2,'0')).join('');}
    changes=avatar&&body.changes&&typeof body.changes==='object'&&!Array.isArray(body.changes)&&Object.keys(body.changes).length===0?{}:validateChanges(body.changes);before=body.before;
    if(!before||typeof before!=='object'||Array.isArray(before)||!same(Object.keys(before).sort(),Object.keys(changes).sort()))throw Error('缺少原始字段');
    for(const [k,v] of Object.entries(before)){if(v!==null&&typeof v!=='string'&&typeof v!=='number'&&!Array.isArray(v))throw Error('原始字段无效');if(JSON.stringify(v).length>6500||same(v,changes[k]))throw Error('请仅提交实际变更')}
    reason=body.reason??'';if(typeof reason!=='string'||reason.length>500||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(reason))throw Error('修改说明无效');
    nickname=typeof body.nickname==='string'?body.nickname.trim():'';
    if(!nickname||nickname.length>40||/[\u0000-\u001f\u007f]/.test(nickname))throw Error('请填写有效的投稿人昵称（最多40字）');
    role=body.role;if(!ROLES.includes(role))throw Error('请选择你与服务器的关系');
    evidence=photo(body.evidenceData,'图片凭证');
    if(evidence)evidenceHash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(evidence))),n=>n.toString(16).padStart(2,'0')).join('');
    const hmac=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.ADMIN_KEY||env.GITHUB_TOKEN),{name:'HMAC',hash:'SHA-256'},false,['sign']);
    clientTag=Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',hmac,new TextEncoder().encode(request.headers.get('CF-Connecting-IP')||'unknown'))),n=>n.toString(16).padStart(2,'0')).join('');
   }catch(e){return reply({error:e.message},400)}
   for(let attempt=0;attempt<3;attempt++){
    const {sha,items,corrections}=await load();const existing=corrections.find(r=>r.id===body.id);
    if(existing)return same([existing.key,existing.sourceId,existing.changes,existing.before,existing.reason,existing.evidenceHash||'',existing.nickname,existing.role,existing.avatarHash||'',existing.avatarBefore||''],[body.key,body.sourceId,changes,before,reason,evidenceHash,nickname,role,avatarHash,avatarBefore])?reply({ok:true,id:body.id,status:existing.status}):reply({error:'投稿编号冲突'},409);
    if((items.find(r=>r.key===body.key)?.version||0)!==body.version)return reply({error:'档案已更新，请重新加载后修改'},409);
    if(corrections.filter(r=>r.clientTag===clientTag&&String(r.submittedAt).slice(0,10)===new Date().toISOString().slice(0,10)).length>=12)return reply({error:'今日纠错提交次数已达上限'},429);
    if(corrections.length>=300)return reply({error:'纠错队列已满，请联系管理员'},409);
    if(avatar&&(items.find(r=>r.key===body.key)?.patch?.avatarOverrideUrl||'')!==avatarBefore)return reply({error:'头像已经更新，请刷新后再提交'},409);
    if(evidence&&!evidenceImageUrl){
     // Content-addressed paths prevent simultaneous retries from replacing a submitted screenshot.
     const asset='emby-wiki/evidence/'+body.id+'-'+evidenceHash.slice(0,24)+'.jpg';
     const old=await gh('contents/'+asset);
     if(old.status===404){
      const upload=await gh('contents/'+asset,{method:'PUT',body:JSON.stringify({message:'wiki: correction evidence',content:evidence})});
      if(!upload.ok){
       if(![409,422].includes(upload.status)||!(await gh('contents/'+asset)).ok)throw Error('图片凭证上传失败，请重试');
      }
     }else if(!old.ok)throw Error('读取图片凭证失败，请重试');
     evidenceImageUrl='https://raw.githubusercontent.com/'+env.REVIEW_REPO+'/main/'+asset;
    }
    if(avatar&&!avatarUrl){
     const asset='emby-wiki/covers/'+body.id+'-'+avatarHash.slice(0,24)+'.jpg';
     const old=await gh('contents/'+asset);
     if(old.status===404){const upload=await gh('contents/'+asset,{method:'PUT',body:JSON.stringify({message:'wiki: correction avatar',content:avatar})});if(!upload.ok&&(![409,422].includes(upload.status)||!(await gh('contents/'+asset)).ok))throw Error('新头像上传失败，请重试')}
     else if(!old.ok)throw Error('读取头像失败，请重试');
     avatarUrl='https://raw.githubusercontent.com/'+env.REVIEW_REPO+'/main/'+asset;
     if(!safeCorrectionAvatar(avatarUrl))throw Error('头像保存地址无效');
    }
    const record={id:body.id,key:body.key,sourceId:body.sourceId,version:body.version,changes,before,reason,nickname,role,submissionDate:chinaDate(),clientTag,evidenceImageUrl,evidenceHash,avatarUrl,avatarHash,avatarBefore,status:'pending',submittedAt:new Date().toISOString()};
    const saved=await store(sha,items,[...corrections,record],'wiki: suggest correction '+body.id);
    if(saved.ok)return reply({ok:true,id:body.id,status:'pending'},201);
    if(![409,422].includes(saved.status))throw Error('纠错提交失败');
   }return reply({error:'同时有其他提交，请重试'},409);
  }
  async function moderate(body){
   for(let attempt=0;attempt<3;attempt++){
    const {sha,items,corrections}=await load(),r=corrections.find(x=>x.id===body.id);
    if(!r||r.status!=='pending')return reply({error:'纠错记录不存在或已审核'},409);
    let next=items,record;
    if(body.action==='approveCorrection'){
     const current=items.find(x=>x.key===r.key);if(current?.patch?.hidden)return reply({error:'档案已下架'},409);
     if((current?.version||0)!==body.version||!Number.isInteger(body.version)||body.sourceId!==r.sourceId)return reply({error:'档案已变更，请刷新后核对'},409);
     if(r.avatarUrl&&(current?.patch?.avatarOverrideUrl||'')!==(r.avatarBefore||''))return reply({error:'头像已经更新，请重新核对'},409);
     try{const patch=Object.keys(r.changes||{}).length?mergeCorrection(current?.patch||{},r.changes,body.baseStats):validateCatalogPatch(current?.patch||{});if(r.avatarUrl){if(!safeCorrectionAvatar(r.avatarUrl))throw Error('头像地址无效');patch.avatarOverrideUrl=r.avatarUrl;}record={key:r.key,sourceId:current?.sourceId||r.sourceId,patch,version:body.version+1,updatedAt:new Date().toISOString()};}catch(e){return reply({error:e.message},400)}
     next=[...items.filter(x=>x.key!==r.key),record];
    }
    const revised=corrections.map(x=>x.id===r.id?{...x,status:body.action==='approveCorrection'?'approved':'rejected',reviewedAt:new Date().toISOString()}:x);
    const saved=await store(sha,next,revised,'wiki: review correction '+r.id);
    if(saved.ok)return reply({ok:true,id:r.id,record});
    if(![409,422].includes(saved.status))throw Error('审核保存失败');
   }return reply({error:'同时有其他修订保存，请重试'},409);
  }
  let body,patch;
  try{
   if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>30000)throw Error('请求格式无效');
   const text=await request.text();if(text.length>30000)throw Error('修订内容过大');body=JSON.parse(text);
   if(['approveCorrection','rejectCorrection'].includes(body.action))return await moderate(body);
   if(typeof body.key!=='string'||!body.key||body.key.length>150||catalogKey(body.key)!==body.key||/[\u0000-\u001f]/.test(body.key))throw Error('档案编号无效');
   if(!Number.isInteger(body.version)||body.version<0)throw Error('请刷新档案后操作');
   if(typeof body.sourceId!=='string'||body.sourceId.length>150)throw Error('档案编号无效');
   patch=validateCatalogPatch(body.patch);
  }catch(e){return reply({error:e.message},400)}
  for(let attempt=0;attempt<3;attempt++){
   const {sha,items,corrections}=await load();const existing=items.find(x=>x.key===body.key);
   if((existing?.version||0)!==body.version)return reply({error:'档案已被修改，请刷新后重试'},409);
   if(!existing&&items.length>=1000)return reply({error:'修订记录已满'},409);
   const record={key:body.key,sourceId:existing?.sourceId||body.sourceId,patch,version:body.version+1,updatedAt:new Date().toISOString()};
   const next=[...items.filter(x=>x.key!==body.key),record];
   const saved=await gh('contents/'+PATH,{method:'PUT',body:JSON.stringify({message:'wiki: catalog revision '+body.key,content:encode(JSON.stringify({schema:1,items:next,corrections},null,2)+'\n'),...(sha?{sha}:{})})});
   if(saved.ok)return reply({ok:true,record});
   if(![409,422].includes(saved.status))throw Error('管理员修订保存失败');
  }
  return reply({error:'同时有其他修订保存，请重试'},409);
 }catch(e){return reply({error:e.message||'管理员修订暂不可用'},502)}
}
