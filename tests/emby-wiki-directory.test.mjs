import test from 'node:test';
import assert from 'node:assert/strict';
import {getDirectory,getProfile,searchDirectory,indexRecord,filterDirectory,exactNameMatches,metric} from '../emby-wiki-directory.mjs';
const index=item=>indexRecord(item,value=>value);
const rows=[
 {name:'Alpha-Pro',catalogKey:'alpha-pro',aliases:['阿尔法'],nature:'公费服',state:'正常运营',network:'三网直连',registration:'邀请',movies:0,moviesWithVersions:4},
 {name:'折纸',catalogKey:'折纸',nature:'公益服',wikiHonorTags:['三幻神'],movieSupplement:{minimum:500},series:2},
 {name:'X',catalogKey:'x',state:'维护中',retention:'签到保号',reportedSeries:200},
 {name:'A.B+',catalogKey:'a.b+',moviesWithVersions:250}
].map(index);
const names=filters=>filterDirectory(rows,filters).map(r=>r.x.name);
test('multi-term searches normalize aliases, punctuation, pinyin and full-width text',()=>{
 assert.deepEqual(names({query:'阿尔法 邀请 直连'}),['Alpha-Pro']);
 assert.deepEqual(names({query:'ＡｌｐｈａPRO'}),['Alpha-Pro']);
 assert.deepEqual(names({query:'zhezhi'}),['折纸']);
 assert.deepEqual(names({query:'AB+'}),['A.B+']);
 assert.deepEqual(names({query:'签到'}),['X']);
});
test('filters intersect without silently promoting unknowns to operating',()=>{
 assert.deepEqual(names({nature:'公费服',state:'正常运营',stats:true}),['Alpha-Pro']);
 assert.deepEqual(names({state:'待核实',honor:true}),['折纸']);
 assert.deepEqual(names({nature:'unknown',state:'维护中'}),['X']);
 assert.deepEqual(names({honor:true,saved:new Set(['x'])}),[]);
 assert.deepEqual(names({saved:new Set(['折纸'])}),['折纸']);
});
test('zero, minimum, version counts, unlabelled figures and missing counts remain distinct',()=>{
 assert.deepEqual(metric(rows[0].x,'movies'),{value:0,method:'不含多版本'});
 assert.equal(metric(rows[1].x,'movies').minimum,true);
 assert.equal(metric(rows[2].x,'series').method,'口径未注明');
 assert.equal(metric(rows[3].x,'movies').method,'包含多版本');
 assert.deepEqual(names({sort:'movies'}),['折纸','A.B+','Alpha-Pro','X']);
 assert.deepEqual(names({sort:'series'}),['X','折纸','Alpha-Pro','A.B+']);
 assert.deepEqual(names({}),['Alpha-Pro','折纸','X','A.B+']);
});
test('protected directory deduplicates reads, loads only selected details, and recovers after outage',async t=>{
 const original=globalThis.fetch;t.after(()=>{globalThis.fetch=original});
 const requests=[];let offline=false;
 globalThis.fetch=async url=>{
  const u=new URL(url);requests.push(u.searchParams.get('mode'));
  assert.equal(u.pathname,'/functions/v1/wiki-catalog');
  if(offline)throw Error('offline');
  const mode=u.searchParams.get('mode');
  if(mode==='directory')return new Response(JSON.stringify({ok:true,partial:false,items:[{name:'Fixture',catalogKey:'fixture',movies:0,series:12}]}));
  if(mode==='profile')return new Response(JSON.stringify({ok:true,item:{name:'Fixture',catalogKey:'fixture',summary:'Detail only'}}));
  return new Response(JSON.stringify({ok:true,keys:['fixture']}));
 };
 const [a,b]=await Promise.all([getDirectory({force:true}),getDirectory({force:true})]);
 assert.deepEqual(requests,['directory']);assert.equal(a,b);
 assert.equal(a.items[0].movies,0);assert.equal(a.items[0].summary,undefined);
 const detail=await getProfile('fixture');assert.equal(detail.item.summary,'Detail only');
 await getProfile('fixture');assert.deepEqual(requests,['directory','profile']);
 assert.deepEqual(await searchDirectory('Detail'),['fixture']);
 await searchDirectory('Detail');assert.deepEqual(requests,['directory','profile','search']);
 offline=true;await assert.rejects(getDirectory({force:true}),/offline/);
 offline=false;assert.equal((await getDirectory({force:true})).partial,false);
});
test('exact aliases and separate editions remain discoverable in directory projections',()=>{
 const records=[{name:'Fixture',catalogKey:'fixture',aliases:['别名']},{name:'Fixture Next',catalogKey:'fixture next',aliases:['别名 Next']}].map(index);
 assert.equal(filterDirectory(records,{query:'别名 Next'})[0].x.name,'Fixture Next');
 assert.equal(exactNameMatches(records,'别名Next')[0].x.name,'Fixture Next');
 assert.equal(filterDirectory(records,{query:'别名 Next',stats:true}).length,0);
});
