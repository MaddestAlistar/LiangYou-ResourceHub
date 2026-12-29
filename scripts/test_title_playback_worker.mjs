import {test} from "node:test";
import assert from "node:assert/strict";
import worker,{normalize,rank,availableEpisodes,selectEntry,fromHtml} from "../labs/title-playback-worker.mjs";

test("strict identity prefers canonical title, rejects wrong film, seasons, and commentary",()=>{
 const titles=["名侦探柯南"];
 assert.equal(rank({vod_id:1,vod_name:"名侦探柯南",type_id:2,vod_year:1996},titles,"tv",1,"1996"),135);
 assert.ok(rank({vod_id:1,vod_name:"名侦探柯南",type_id:2,vod_year:1996},titles,"tv",1,"1996")>
    rank({vod_id:9,vod_name:"名侦探柯南（国语）",type_id:2,vod_year:1996},titles,"tv",1,"1996"));
 assert.equal(rank({vod_id:2,vod_name:"名侦探柯南 第二季",type_id:2},titles,"tv",1,"1996"),0);
 assert.equal(rank({vod_id:3,vod_name:"名侦探柯南 第二季",type_id:2},titles,"tv",2,"1996"),100);
 assert.equal(rank({vod_id:4,vod_name:"名侦探柯南：解说",type_id:2},titles,"tv",1,"1996"),0);
 assert.equal(rank({vod_id:5,vod_name:"名侦探柯南",type_id:1},titles,"tv",1,"1996"),0);
 assert.equal(rank({vod_id:6,vod_name:"名侦探柯南 剧场版",type_id:2},titles,"tv",1,"1996"),0);
 assert.equal(rank({vod_id:7,vod_name:"沙丘",type_id:1,vod_year:1984},["沙丘"],"movie",1,"2021"),0);
 assert.equal(normalize("《名侦探柯南》").replace(/[《》]/g,""),"名侦探柯南");
});
test("source episode matching uses exact numbered episodes and respects seasons",()=>{
 const lines=[{url:"第1集$https://example.com/1.mp4#第2集$https://example.com/2.mp4"},
              {url:"第2集$https://example.com/2b.mp4"}];
 assert.deepEqual(availableEpisodes(lines,"tv"),[1,2]);
 assert.equal(selectEntry(lines[0],"tv",2)?.url,"https://example.com/2.mp4");
 assert.equal(selectEntry(lines[0],"tv",3),undefined);
 assert.equal(selectEntry(lines[0],"movie",2),null);
});
test("explicit HTML media extraction ignores ordinary hyperlinks",()=>{
 assert.equal(fromHtml('<video controls src="https://cdn.example.com/test.mp4"></video>'),"https://cdn.example.com/test.mp4");
 assert.equal(fromHtml('<a href="https://example.com/watch">play</a>'),null);
});
test("only health is public without TMDB credentials and does not claim a proxy",async()=>{
 const h=await worker.fetch(new Request("https://example.com/health"),{},{waitUntil(){}});
 const data=await h.json();
 assert.equal(data.ok,true);
 assert.equal(data.videoProxy,false);
 const missing=await worker.fetch(new Request("https://example.com/api/title/tv/30983"),{},{waitUntil(){}});
 const unavailable=await missing.json();
 assert.equal(missing.status,502);
 assert.equal(unavailable.status,"unavailable");
});


import {openFilm} from "../labs/title-playback-worker.mjs";
import {test as openFilmTest} from "node:test";
import {strict as openFilmAssert} from "node:assert";
openFilmTest("open-film registry requires exact film identity and year",()=>{
 const film=openFilm({title:"辛特尔",originalTitle:"Sintel",year:"2010"},"movie");
 openFilmAssert.equal(film?.file,"Sintel.mp4");
 openFilmAssert.match(film.credit,/CC BY 3\.0/);
 openFilmAssert.equal(openFilm({title:"Sintel",year:"2011"},"movie"),null);
 openFilmAssert.equal(openFilm({title:"Sintel",year:"2010"},"tv"),null);
 openFilmAssert.equal(openFilm({title:"Sintel trailer",year:"2010"},"movie"),null);
});

test("paired playback returns at most one distinct verified backup, respects skips and leaves old clients unchanged",async t=>{
 const oldCache=globalThis.caches,oldFetch=globalThis.fetch;
 t.after(()=>{globalThis.caches=oldCache;globalThis.fetch=oldFetch;});
 const lines=["broken","one","alias","two","three"].map(channel=>({number:1,provider:"aggregate",channel,
  url:"https://cdn.example.test/"+(channel==="alias"?"one":channel)+".m3u8"}));
 lines.push({number:2,provider:"aggregate",channel:"future",url:"https://cdn.example.test/future.m3u8"});
 const base={ok:true,status:"matched",workId:"tmdb-tv-123",kind:"tv",tmdbId:123,season:1,episodes:[1,2],
  complete:true,matchedTitle:"Fixture",_extraLines:lines,_lines:[]};
 const requests=[];
 globalThis.caches={default:{match:async()=>Response.json(base)}};
 globalThis.fetch=async(url,options)=>{
  requests.push([url,options.headers.range]);
  return new Response(url.includes("broken")?"<html>invalid":"#EXTM3U\n#EXTINF:5,\nvideo.ts",{status:206,
   headers:{"access-control-allow-origin":"*"}});
 };
 const query=async extra=>(await worker.fetch(new Request("https://example.test/api/play/tv/123?season=1&episode=1"+extra),{},{})).json();
 const legacy=await query("");
 assert.equal(legacy.status,"ready");assert.equal(legacy.alternate,undefined);
 requests.length=0;
 const pair=await query("&choices=2");
 assert.equal(pair.status,"ready");assert.equal(pair.videoProxied,false);
 assert.deepEqual([pair.media.sourceKey,pair.alternate.sourceKey],["aggregate:one","aggregate:two"]);
 assert.notEqual(pair.media.url,pair.alternate.url);
 assert.equal(requests.length,4,"a duplicate URL needs only one verification");
 assert.ok(requests.every(([url,range])=>!url.includes("future")&&range==="bytes=0-1023"));
 assert.equal(pair._extraLines,undefined);
 const skip=await query("&choices=2&skip=aggregate:one,aggregate:alias,aggregate:two");
 assert.equal(skip.media.sourceKey,"aggregate:three");assert.equal(skip.alternate,undefined);
 const none=await query("&choices=2&skip=aggregate");
 assert.equal(none.status,"no_verified_stream");
});
