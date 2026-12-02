// A deadline includes both response headers and consumption of the response body.
export async function fetchWithDeadline(url,options={},timeoutMs=7500,fetcher=fetch){
 const controller=new AbortController(),parent=options.signal;
 const abort=()=>controller.abort(parent?.reason);
 if(parent?.aborted)abort();else parent?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(()=>controller.abort(new DOMException('Request timed out','TimeoutError')),timeoutMs);
 const cleanup=()=>{clearTimeout(timer);parent?.removeEventListener('abort',abort);};
 try{
  const response=await fetcher(url,{...options,signal:controller.signal});
  if(!response.body){cleanup();return response;}
  const reader=response.body.getReader();let finished=false;
  const finish=()=>{if(finished)return;finished=true;cleanup();controller.signal.removeEventListener('abort',onAbort);};
  let sink;
  const onAbort=()=>{if(finished)return;const reason=controller.signal.reason||new DOMException('Aborted','AbortError');finish();sink.error(reason);reader.cancel(reason).catch(()=>{});};
  const body=new ReadableStream({
   start(c){sink=c;controller.signal.addEventListener('abort',onAbort,{once:true});if(controller.signal.aborted)onAbort();},
   async pull(c){if(finished)return;try{const item=await reader.read();if(finished)return;if(item.done){finish();c.close();}else c.enqueue(item.value);}catch(e){if(!finished){finish();c.error(e);}}},
   cancel(reason){finish();return reader.cancel(reason);}
  });
  return new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
 }catch(e){cleanup();throw e;}
}

export async function readLimitedText(response,max=160000){
 const reader=response.body?.getReader();if(!reader)return '';
 let length=0;const parts=[];
 try{
  while(true){const item=await reader.read();if(item.done)break;length+=item.value.byteLength;
   if(length>max)throw Error('response_too_large');parts.push(item.value);}
  const bytes=new Uint8Array(length);let offset=0;
  for(const part of parts){bytes.set(part,offset);offset+=part.byteLength;}
  return new TextDecoder().decode(bytes);
 }finally{await reader.cancel().catch(()=>{});}
}
