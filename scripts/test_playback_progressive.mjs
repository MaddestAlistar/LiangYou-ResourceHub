import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startDiscovery,cacheLifetime} from '../labs/title-playback-worker.mjs';
import {fetchWithDeadline,readLimitedText} from '../labs/playback-network.mjs';
import {discoverExtra,VOD_APIS} from '../labs/playback-extra-sources.mjs';
const record={title:'Test Series',originalTitle:'',year:'2020',seasons:[]};
const identity={kind:'tv',tmdbId:null,workId:'imdb-tt1234567',season:1};
const extra=n=>({lines:[{number:n,provider:'aggregate',channel:'wolong',url:`https://cdn.example.test/${n}.m3u8`}],episodes:[n],checked:2});
const defer=()=>{let resolve;return {promise:new Promise(r=>resolve=r),resolve};};

test('first matched catalogue returns before the slow main channel; completion keeps later episodes and caches successful backups',async()=>{
 const gate=defer(),later=defer(),writes=[];
 const job=startDiscovery(record,identity,new Request('https://test.example/catalogue'),{
  cache:{async put(key,value){writes.push({ttl:value.headers.get('cache-control'),body:await value.json()});}},
  primary:async()=>{await gate.promise;return {status:'unavailable',source:null};},
  extras:async(_r,_k,_s,{onProgress})=>{onProgress(extra(1));await later.promise;return {...extra(2),episodes:[1,2],lines:[...extra(1).lines,...extra(2).lines]};}
 });
 const first=await job.first;
 assert.equal(first.complete,false);assert.deepEqual(first.episodes,[1]);assert.equal(first.status,'matched');
 let done=false;job.done.then(()=>done=true);await Promise.resolve();assert.equal(done,false);
 later.resolve();gate.resolve();const final=await job.done;
 assert.equal(final.complete,true);assert.deepEqual(final.episodes,[1,2]);assert.equal(final.status,'matched');
 assert.equal(writes.at(-1).ttl,'public,max-age=1800');assert.deepEqual(writes.at(-1).body.episodes,[1,2]);
});

test('unavailable providers never create a negative cache; no-match entries are short lived',async()=>{
 const writes=[];
 const job=startDiscovery(record,identity,new Request('https://test.example/missing'),{
  primary:async()=>({status:'unavailable',source:null}),extras:async()=>({lines:[],episodes:[],checked:19}),
  cache:{async put(...args){writes.push(args);}}
 });
 assert.equal((await job.first).status,'unavailable');await job.done;assert.equal(writes.length,0);
 assert.equal(cacheLifetime({status:'no_match',complete:true}),120);
 assert.equal(cacheLifetime({status:'matched',complete:false}),45);
});

test('a response that sends headers but stalls its body is aborted by the same deadline',async()=>{
 let cancelled=false;
 const response=await fetchWithDeadline('https://test.example/stall',{},25,async()=>new Response(new ReadableStream({cancel(){cancelled=true;}})));
 await assert.rejects(readLimitedText(response),e=>e.name==='TimeoutError');
 assert.equal(cancelled,true);
});

test('closing the parent request cancels body reading and oversized data is cancelled',async()=>{
 const parent=new AbortController();let cancelled=false;
 const response=await fetchWithDeadline('https://test.example/stall',{signal:parent.signal},1000,async()=>new Response(new ReadableStream({cancel(){cancelled=true;}})));
 const pending=readLimitedText(response);parent.abort();await assert.rejects(pending,e=>e.name==='AbortError');assert.equal(cancelled,true);
 const tooBig=new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array(200));},cancel(){cancelled=true;}}));
 await assert.rejects(readLimitedText(tooBig,100),/response_too_large/);
});

test('progress notifications expose early results and discovery still visits the last configured channel',async()=>{
 const visited=new Set(),updates=[];
 const result=await discoverExtra(record,'tv',1,{onProgress:x=>updates.push(x),fetcher:async raw=>{
  const u=new URL(raw);if(!u.searchParams.has('ac'))return Response.json({data:[]});
  visited.add(u.host);const index=VOD_APIS.findIndex(([,url])=>new URL(url).host===u.host);
  return Response.json({list:[{vod_name:record.title,vod_year:'2020',vod_play_url:`第${index+1}集$https://cdn.example.test/${index+1}.m3u8`}]});
 }});
 assert.equal(visited.size,18);assert.equal(result.episodes.length,18);
 assert.ok(updates.some(x=>x.episodes.length>0&&x.checked<19));
 assert.equal(result.checked,19);
});
