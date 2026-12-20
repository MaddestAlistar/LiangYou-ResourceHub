const ORIGIN='https://maddestalistar.github.io';
const PREVIEW='__wiki_private_preview__';
const url=Deno.env.get('SUPABASE_URL')||'';
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
const anon=Deno.env.get('SUPABASE_ANON_KEY')||'';
const fields='id,server_key,nickname,relationship,usage_period,body,stability,library,updates,playback,service,status,created_at,updated_at,reviewed_at,moderation_note';
const scores=['stability','library','updates','playback','service'];
const uuid=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v);
const server=(v:unknown)=>typeof v==='string'&&v.length>0&&v.length<=150&&v===v.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')&&!/[\u0000-\u001f\u007f]/.test(v);
const text=(v:unknown,min:number,max:number)=>typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);
class ApiError extends Error{status:number;constructor(status:number,msg:string){super(msg);this.status=status}}
function requireOK(ok:unknown,msg='请求参数无效',status=400){if(!ok)throw new ApiError(status,msg)}
async function db(path:string,{method='GET',query={},body,prefer='return=representation'}:{method?:string,query?:Record<string,string>,body?:unknown,prefer?:string}={}){
 const target=new URL(url+'/rest/v1/'+path);for(const [k,v] of Object.entries(query))target.searchParams.set(k,v);
 const res=await fetch(target,{method,headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json',Prefer:prefer},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(12000)});
 if(!res.ok){let msg='数据库请求失败';try{const e=await res.json();if(e.message==='Please wait before submitting again')msg='提交间隔至少60秒';else if(e.message==='Daily review limit')msg='今日评价次数已达上限';else if(e.message==='Comments are disabled')msg='评价功能暂未开放'}catch{}throw new ApiError(400,msg)}
 const raw=await res.text();return raw?JSON.parse(raw):null;
}
async function user(req:Request){
 const auth=req.headers.get('Authorization')||'';requireOK(/^Bearer [A-Za-z0-9._-]+$/.test(auth),'请先登录并验证邮箱',401);
 const r=await fetch(url+'/auth/v1/user',{headers:{apikey:anon||service,Authorization:auth},signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw new ApiError(401,'登录已失效，请重新验证邮箱');const u=await r.json();
 requireOK(uuid(u.id)&&typeof u.email==='string'&&u.email_confirmed_at&&!u.is_anonymous,'请使用已验证邮箱的账户',403);return u.id as string;
}
async function moderator(id:string){return (await db('wiki_comment_moderators',{query:{select:'user_id',user_id:'eq.'+id,limit:'1'}})).length===1}
async function settings(){const r=await db('wiki_comment_settings',{query:{select:'enabled,captcha_site_key',singleton:'eq.true',limit:'1'}});return {enabled:r[0]?.enabled===true,captchaSiteKey:r[0]?.captcha_site_key||''}}
async function read(req:Request){
 requireOK(req.headers.get('content-type')?.startsWith('application/json'),'请使用 JSON 请求');
 const reader=req.body?.getReader();requireOK(reader,'请求内容为空');
 let length=0,parts:Uint8Array[]=[];
 while(true){const {done,value}=await reader!.read();if(done)break;length+=value.byteLength;if(length>16000){await reader!.cancel();throw new ApiError(413,'请求过大')}parts.push(value)}
 const bytes=new Uint8Array(length);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length}
 try{const b=JSON.parse(new TextDecoder().decode(bytes));requireOK(b&&typeof b==='object'&&!Array.isArray(b));return b}catch{throw new ApiError(400,'请求格式无效')}
}
async function approved(reviewId:string,uid:string){const r=await db('wiki_reviews',{query:{select:'id,user_id',id:'eq.'+reviewId,status:'eq.approved',server_key:'neq.'+PREVIEW,limit:'1'}});requireOK(r.length===1,'评价不存在或尚未公开',404);requireOK(r[0].user_id!==uid,'不能对自己的评价点赞或举报');}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get('Origin')||'';
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':origin===ORIGIN?ORIGIN:'null','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Vary':'Origin'};
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(req.method==='OPTIONS')return new Response(null,{status:origin===ORIGIN?204:403,headers});
 try{
  requireOK(!origin||origin===ORIGIN,'来源不允许',403);
  requireOK(url&&service,'评价服务暂不可用',503);
  if(req.method==='GET'){
   const p=new URL(req.url).searchParams;const config=await settings();if(p.get('config')==='1')return reply({ok:true,...config});const key=p.get('server');requireOK(server(key)&&key!==PREVIEW,'服务器编号无效');if(!config.enabled)return reply({ok:true,enabled:false,review_count:0,rating_count:0,scores:null,items:[]});
   const offset=Number(p.get('offset')||0);requireOK(Number.isInteger(offset)&&offset>=0&&offset<=10000);
   const result=await db('rpc/wiki_review_feed',{method:'POST',body:{p_server:key,p_offset:offset}});
   return reply({ok:true,...result});
  }
  requireOK(req.method==='POST','请求方法不允许',405);
  const b=await read(req);const uid=await user(req);
  if(b.action==='moderationList'||b.action==='moderate'||b.action==='resolveReport'){
   requireOK(await moderator(uid),'没有审核权限',403);
   if(b.action==='moderationList'){
    const status=['pending','approved','rejected','hidden'].includes(b.status)?b.status:'pending';
    const items=await db('wiki_reviews',{query:{select:fields,status:'eq.'+status,order:'updated_at.desc',limit:'100'}});
    const reports=await db('wiki_review_reports',{query:{select:'review_id,reason,created_at',status:'eq.pending',order:'created_at.desc',limit:'100'}});
    return reply({ok:true,items,reports});
   }
   if(b.action==='resolveReport'){
    requireOK(uuid(b.id)&&['resolved','dismissed'].includes(b.status));
    await db('wiki_review_reports',{method:'PATCH',query:{review_id:'eq.'+b.id,status:'eq.pending'},body:{status:b.status}});
    return reply({ok:true});
   }
   requireOK(uuid(b.id)&&['approved','rejected','hidden'].includes(b.status)&&text(b.note??'',0,500)&&typeof b.updated_at==='string'&&Number.isFinite(Date.parse(b.updated_at)));
   const old=b.status==='hidden'?'approved':'pending';
   const rows=await db('wiki_reviews',{method:'PATCH',query:{id:'eq.'+b.id,status:'eq.'+old,updated_at:'eq.'+b.updated_at},body:{status:b.status,moderation_note:(b.note||'').trim(),reviewed_at:new Date().toISOString()}});
   requireOK(rows.length===1,'评价已变化，请刷新后审核',409);return reply({ok:true});
  }
  if(b.action==='previewFeed'){
   requireOK(await moderator(uid),'没有审核权限',403);
   const result=await db('rpc/wiki_review_feed',{method:'POST',body:{p_server:PREVIEW,p_offset:0}});
   return reply({ok:true,...result,enabled:true});
  }
  if(b.server===PREVIEW){
   requireOK(['mine','submit','withdraw'].includes(b.action)&&await moderator(uid),'没有审核权限',403);
  }else requireOK((await settings()).enabled,'评价功能暂未开放',503);
  if(b.action==='mine'){
   requireOK(server(b.server));const items=await db('wiki_reviews',{query:{select:fields,server_key:'eq.'+b.server,user_id:'eq.'+uid,limit:'1'}});return reply({ok:true,item:items[0]||null});
  }
  if(b.action==='submit'){
   requireOK(server(b.server)&&text(b.nickname,1,40)&&text(b.body,10,1500)&&['user','owner','admin','editor'].includes(b.relationship)&&['trial','month','quarter','long'].includes(b.usage_period));
   const ratings=b.relationship==='user'?Object.fromEntries(scores.map(k=>[k,b.scores?.[k]])):{};
   requireOK(b.relationship!=='user'||scores.every(k=>Number.isInteger(ratings[k])&&ratings[k]>=1&&ratings[k]<=10),'请完成五项1至10分的评分');
   requireOK(!/@[^\s]+\.[^\s]+/.test(b.nickname),'昵称不得包含邮箱地址');
   const id=await db('rpc/wiki_submit_review',{method:'POST',body:{p_user:uid,p_server:b.server,p_nickname:b.nickname.trim(),p_relationship:b.relationship,p_usage:b.usage_period,p_body:b.body.trim(),p_scores:ratings}});
   return reply({ok:true,id,status:'pending'},201);
  }
  if(b.action==='withdraw'){
   requireOK(server(b.server));await db('wiki_reviews',{method:'PATCH',query:{server_key:'eq.'+b.server,user_id:'eq.'+uid},body:{status:'hidden',updated_at:new Date().toISOString()}});return reply({ok:true});
  }
  if(b.action==='vote'||b.action==='report'){
   requireOK(uuid(b.id));await approved(b.id,uid);
   if(b.action==='vote'){
    requireOK(typeof b.helpful==='boolean');
    if(b.helpful)await db('wiki_review_votes',{method:'POST',query:{on_conflict:'review_id,user_id'},body:{review_id:b.id,user_id:uid},prefer:'resolution=ignore-duplicates,return=minimal'});
    else await db('wiki_review_votes',{method:'DELETE',query:{review_id:'eq.'+b.id,user_id:'eq.'+uid},prefer:'return=minimal'});
   }else{
    requireOK(text(b.reason,3,500));
    const recent=await db('wiki_review_reports',{query:{select:'review_id',user_id:'eq.'+uid,created_at:'gt.'+new Date(Date.now()-86400000).toISOString(),limit:'10'}});
    requireOK(recent.length<10,'今日举报次数已达上限',429);
    await db('wiki_review_reports',{method:'POST',query:{on_conflict:'review_id,user_id'},body:{review_id:b.id,user_id:uid,reason:b.reason.trim()},prefer:'resolution=ignore-duplicates,return=minimal'});
   }
   return reply({ok:true});
  }
  throw new ApiError(400,'不支持的操作');
 }catch(e){return reply({ok:false,error:e instanceof ApiError?e.message:'评价服务暂不可用'},e instanceof ApiError?e.status:500)}
});
