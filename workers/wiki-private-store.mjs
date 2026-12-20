// Route Wiki metadata only to the private database. Images and other queues stay on GitHub.
const ENDPOINT='https://edojyfbjjicrvexnmqyt.supabase.co/functions/v1/wiki-private-store';
const documentKeys=new Map([['contents/emby-wiki/entries.json','entries'],['contents/emby-wiki/catalog-overrides.json','overrides']]);
const encoder=new TextEncoder();
const to64=s=>{const bytes=encoder.encode(s);let out='';for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(out)};
const json=(body,status)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
export async function wikiStorageKey(env){
 if(typeof env.ADMIN_KEY!=='string'||env.ADMIN_KEY.length<24)throw Error('档案存储密钥未配置');
 const key=await crypto.subtle.importKey('raw',encoder.encode(env.ADMIN_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode('liangyou-wiki-private-store-v1'))),v=>v.toString(16).padStart(2,'0')).join('');
}
export async function verifyWikiStorage(request,env){
 if(request.method!=='GET')return new Response(null,{status:405});
 const token=request.headers.get('X-Wiki-Storage-Key')||'';
 if(!/^[a-f0-9]{64}$/.test(token))return new Response(null,{status:401});
 try{const expected=await wikiStorageKey(env);let diff=0;for(let i=0;i<64;i++)diff|=token.charCodeAt(i)^expected.charCodeAt(i);return new Response(null,{status:diff===0?204:401,headers:{'Cache-Control':'no-store'}})}catch{return new Response(null,{status:503})}
}
export function privateWikiGithub(env,fetcher,github){
 if(env.WIKI_PRIVATE_STORE!=='1')return github;
 return async(path,opts={})=>{
  const document=documentKeys.get(path);
  if(!document)return github(path,opts);
  const method=opts.method||'GET',key=await wikiStorageKey(env),url=ENDPOINT+'?document='+document;
  const privateCall=(method,body)=>fetcher(url,{method,headers:{'X-Wiki-Storage-Key':key,'Content-Type':'application/json'},...(body?{body}:{}),signal:AbortSignal.timeout(25000)});
  if(method==='PUT')return privateCall('PUT',opts.body);
  if(method!=='GET')return json({error:'Method not allowed'},405);
  const current=await privateCall('GET');
  if(current.status!==404)return current;
  // First access only: import the current GitHub version atomically. Never fall back on a storage outage.
  const legacy=await github(path);
  let content;
  if(legacy.status===404)content=to64(JSON.stringify(document==='entries'?{schema:1,items:[]}:{schema:1,items:[],corrections:[]}));
  else if(!legacy.ok)return legacy;
  else{
   let file=await legacy.json();
   if(file.encoding!=='base64'){const blob=await github('git/blobs/'+file.sha);if(!blob.ok)return blob;file=await blob.json()}
   content=String(file.content||'').replace(/\s/g,'');
   if(!content)return json({error:'Legacy document unavailable'},502);
  }
  const imported=await privateCall('PUT',JSON.stringify({content}));
  if(!imported.ok&&imported.status!==409)return imported;
  return privateCall('GET');
 };
}
