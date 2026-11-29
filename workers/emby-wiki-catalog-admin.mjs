import {catalogKey,validateCatalogPatch} from '../emby-wiki-overrides.mjs';
const PATH='emby-wiki/catalog-overrides.json';
const response=(data,status,origin)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':origin,'Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const encode=s=>{let a='';const b=new TextEncoder().encode(s);for(let i=0;i<b.length;i+=8192)a+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(a)};
const decode=s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/\s/g,'')),x=>x.charCodeAt(0)));
export async function serveCatalogOverrides(request,env,{origin='',allowed='https://maddestalistar.github.io',fetcher=fetch}={}){
 const admin=new URL(request.url).pathname==='/emby-wiki-catalog-admin',cors=admin?(origin===allowed?origin:'null'):'*';
 const reply=(data,status=200)=>response(data,status,cors);
 if(admin){if(origin!==allowed)return reply({error:'Origin not allowed'},403);const key=request.headers.get('X-Admin-Key')||'';if(!env.ADMIN_KEY||key.length<24||key!==env.ADMIN_KEY)return reply({error:'管理员密钥错误'},401)}
 if(!['GET',...(admin?['POST']:[])].includes(request.method))return reply({error:'Method not allowed'},405);
 if(!env.GITHUB_TOKEN||!env.REVIEW_REPO)return reply({error:'档案修订服务未配置'},503);
 const gh=(path,opts={})=>fetcher('https://api.github.com/repos/'+env.REVIEW_REPO+'/'+path,{...opts,headers:{Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'LiangYou-Wiki-Catalog','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(20000)});
 async function load(){
  const r=await gh('contents/'+PATH);
  if(r.status===404)return {sha:null,items:[]};
  if(!r.ok)throw Error('读取管理员修订失败');
  let f=await r.json();const sha=f.sha;
  if(f.encoding!=='base64'){const blob=await gh('git/blobs/'+sha);if(!blob.ok)throw Error('读取管理员修订失败');f=await blob.json()}
  const data=JSON.parse(decode(f.content));if(data.schema!==1||!Array.isArray(data.items)||data.items.length>1000)throw Error('管理员修订数据异常');
  return {sha,items:data.items};
 }
 try{
  if(request.method==='GET'){const {items}=await load();return reply({ok:true,items})}
  let body,patch;
  try{
   if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>30000)throw Error('请求格式无效');
   const text=await request.text();if(text.length>30000)throw Error('修订内容过大');body=JSON.parse(text);
   if(typeof body.key!=='string'||!body.key||body.key.length>150||catalogKey(body.key)!==body.key||/[\u0000-\u001f]/.test(body.key))throw Error('档案编号无效');
   if(!Number.isInteger(body.version)||body.version<0)throw Error('请刷新档案后操作');
   if(typeof body.sourceId!=='string'||body.sourceId.length>150)throw Error('档案编号无效');
   patch=validateCatalogPatch(body.patch);
  }catch(e){return reply({error:e.message},400)}
  for(let attempt=0;attempt<3;attempt++){
   const {sha,items}=await load();const existing=items.find(x=>x.key===body.key);
   if((existing?.version||0)!==body.version)return reply({error:'档案已被修改，请刷新后重试'},409);
   if(!existing&&items.length>=1000)return reply({error:'修订记录已满'},409);
   const record={key:body.key,sourceId:existing?.sourceId||body.sourceId,patch,version:body.version+1,updatedAt:new Date().toISOString()};
   const next=[...items.filter(x=>x.key!==body.key),record];
   const saved=await gh('contents/'+PATH,{method:'PUT',body:JSON.stringify({message:'wiki: catalog revision '+body.key,content:encode(JSON.stringify({schema:1,items:next},null,2)+'\n'),...(sha?{sha}:{})})});
   if(saved.ok)return reply({ok:true,record});
   if(![409,422].includes(saved.status))throw Error('管理员修订保存失败');
  }
  return reply({error:'同时有其他修订保存，请重试'},409);
 }catch(e){return reply({error:e.message||'管理员修订暂不可用'},502)}
}
