import test from 'node:test';
import assert from 'node:assert/strict';
import {libraryView} from '../emby-wiki-library-view.mjs';
import {applyCatalogOverrides} from '../emby-wiki-overrides.mjs';
import '../tests/emby-wiki-directory.test.mjs';

// Production source data lives in a private database. These synthetic regressions
// exercise the display contract without embedding or downloading the archive.
test('zero and unknown statistics, dates and counting methods stay distinct',()=>{
 const old={name:'Fixture',publicStats:{movies:0,series:26,date:'2026-10-01',method:'unspecified'}};
 const view=libraryView(old);
 assert.equal(view.reportedMovies,0);assert.equal(view.reportedSeries,26);
 assert.equal(view.movies,null);assert.equal(view.moviesWithVersions,null);
 assert.equal(view.statsDate,'2026-10-01');assert.equal(view.historicalStats,true);
 assert.equal(old.reportedMovies,undefined);
 for(const [method,field] of [['includingVersions','moviesWithVersions'],['excludingVersions','movies']]){
  const v=libraryView({publicStats:{movies:500,series:null,date:'',method}});
  assert.equal(v[field],500);assert.equal(v.reportedMovies,null);assert.equal(v.statsDate,'');
 }
});
test('administrator overrides and source snapshots do not mix count columns',()=>{
 const item={name:'Fixture',id:'fixture',publicStats:{movies:100,series:20,date:'2026-10-01',method:'unspecified'}};
 const [edited]=applyCatalogOverrides([item],[{key:'fixture',patch:{summary:'Edited',stats:{movies:0,series:4,date:'2026-12-01'}}}]);
 const view=libraryView(edited);
 assert.equal(view.movies,0);assert.equal(view.series,4);assert.equal(view.reportedMovies,null);
 assert.equal(view.statsDate,'2026-12-01');assert.equal(item.summary,undefined);
 assert.equal(applyCatalogOverrides([item],[{key:'fixture',patch:{hidden:true}}]).length,0);
 assert.equal(applyCatalogOverrides([item],[{key:'fixture',patch:{hidden:true}}],{includeHidden:true})[0].catalogHidden,true);
});
test('current owner snapshot takes precedence over older statistics',()=>{
 const item={name:'Fixture',statsDate:'2026-10-01',ownerStats:{movies:5,series:0,date:'2026-12-01'},publicStats:{movies:200,date:'2026-11-01',method:'unspecified'}};
 const view=libraryView(item,new Date('2026-12-21'));
 assert.equal(view.movies,5);assert.equal(view.series,0);assert.equal(view.ownerStatsActive,true);
});
test('reviewed icon matches preserve editions and never use arbitrary profile image URLs',async()=>{
 const {wikiIcon,wikiIcons}=await import('../emby-wiki-icons.mjs');
 assert.ok(wikiIcons.length>=60);
 assert.ok(wikiIcon({name:'宸宇'}).includes('LiangYou-IconLibrary'));
 assert.ok(wikiIcon({name:'云海'}).includes('LiangYou-IconLibrary'));
 assert.notEqual(wikiIcon({name:'Panda TV'}),wikiIcon({name:'panda cine'}));
 assert.match(wikiIcon({name:'瞬影Pro'}),/LiangYou-IconLibrary\/main\/icons\/liangyou\/shunying-01\.png$/);
 assert.equal(wikiIcon({name:'拾光Next'}),'');
 assert.equal(wikiIcon({name:'unknown',iconUrl:'https://evil.test/icon.png'}),'');
 for(const icon of wikiIcons){assert.match(icon.url,/^https:\/\//);assert.match(icon.url,/\.(png|jpe?g|webp)$/i)}
});

test('A–Z interleaves English and Chinese pinyin, then numbers; preserves server names',async()=>{
 const {compareWikiNames}=await import('../emby-wiki-sort.mjs');
 const names=['9527','星烁','Cherry','百花剧院','Aetrix','乐观','Ember','茶百道','69硬盘服','Zeta'];
 assert.deepEqual(names.map(name=>({name})).sort(compareWikiNames).map(x=>x.name),['Aetrix','百花剧院','茶百道','Cherry','Ember','乐观','星烁','Zeta','69硬盘服','9527']);
 assert.equal(compareWikiNames({name:'server 2'},{name:'Server 10'})<0,true);
});

test('regional reads share preload and retry only transient failures',async t=>{
 const {wikiRead}=await import('../emby-wiki-read.mjs');
 const url='https://unit.test/wiki-catalog?mode=page';
 const region=url+'&forceFunctionRegion=ap-southeast-1';
 const calls=[];
 t.mock.method(globalThis,'fetch',async u=>{calls.push(String(u));return new Response('ok')});
 const preload=status=>({url:region,response:Promise.resolve(new Response('',{status}))});
 for(const status of [200,403,429])assert.equal((await wikiRead(url,{},preload(status))).status,status);
 assert.deepEqual(calls,[]);
 await wikiRead(url,{},preload(503));
 await wikiRead(url);
 assert.deepEqual(calls,[url,region]);
});

test('saved landing page excludes private fields, search, and partial results, and expires',async t=>{
 const {getPage,landingPage}=await import('../emby-wiki-gateway.mjs?test=landing');
 const saved=new Map();
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)}});
 t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage});
 let partial=false,now=1800000000000;
 t.mock.method(Date,'now',()=>now);
 t.mock.method(globalThis,'fetch',async()=>Response.json({ok:true,page:1,pageSize:12,total:1,partial,
  items:[{name:'Demo',catalogKey:'demo',movies:20,summary:'secret',note:'secret'}],
  overview:{all:1,operating:1,community:0,sponsored:0},profile:'secret'}));
 await getPage({query:'demo'});await getPage({saved:new Set(['demo'])});await getPage({access:'开放注册'});
 partial=true;await getPage({force:true});assert.equal(saved.size,0);
 partial=false;await getPage({force:true});assert.equal(saved.size,1);
 assert.deepEqual(landingPage().items,[{name:'Demo',catalogKey:'demo',movies:20}]);
 assert.doesNotMatch([...saved.values()][0],/secret/);
 now+=601000;assert.equal(landingPage(),null);assert.equal(saved.size,0);
});
