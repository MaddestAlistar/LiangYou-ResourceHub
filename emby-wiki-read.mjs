// Only for read operations. Keep compute close to Postgres. One ordinary-route
// retry is allowed on a transient gateway/network failure, never on a denial.
export async function wikiRead(url,init={},first){
 const target=new URL(url);
 target.searchParams.set('forceFunctionRegion','ap-southeast-1');
 try{
  const res=await (first?.url===target.href?first.response:fetch(target,init));
  if(![502,503,504].includes(res.status)||init.signal?.aborted)return res;
 }catch(e){
  if(e.name!=='TypeError'||init.signal?.aborted)throw e;
 }
 return fetch(url,init);
}
