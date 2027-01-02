/* Exact anime edition reconciliation: never join unrelated seasons. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const scope={};
runInNewContext(readFileSync(new URL('../media-core.js',import.meta.url),'utf8'),scope);
const core=scope.LiangYouMedia;

// The calendar changes every season. Keep edition-specific examples independent
// of the active feed and check the real catalog and news archive separately.
const ranma={
  id:'bangumi-637802',kind:'anime',title:'乱马1/2 第三季',
  original_title:'らんま1/2 第3期',date:'2026-10-03',
  aliases:['bangumi-637802','mal-63801','anilist-209872'],mal_id:63801,
  ratings:[{source:'Bangumi',value:7.5}]
};

test('Japanese third-season titles match despite original remake year',()=>{
  assert.equal(core.animeTitleKey('らんま1/2 第3期'),core.animeTitleKey('らんま1/2 (2024) 第3期'));
  assert.notEqual(core.animeTitleKey('らんま1/2 第2期'),core.animeTitleKey('らんま1/2 (2024) 第3期'));
});

test('Ranma 2026 keeps verified Bangumi data when optional MAL/AniList records are absent',()=>{
  const aliases=Object.fromEntries(ranma.aliases.map(id=>[id,ranma.id]));
  const current=core.mergeAnimeCatalog({works:{[ranma.id]:ranma},aliases});
  const source=current.works['bangumi-637802'];
  assert.ok(source);
  assert.equal(source.title,'乱马1/2 第三季');
  assert.ok(source.ratings.some(x=>x.source==='Bangumi'&&x.value===7.5));
  // A verified provider ID can resolve to the Bangumi record without a
  // separate MAL/AniList work card. Never create a second work for that ID.
  for(const id of ['mal-63801','anilist-209872']){
    assert.equal(current.works[id],undefined);
    assert.equal(current.aliases[id],ranma.id);
  }
});

test('Ranma 2026 merges additional MAL/AniList scores only with matching season identity',()=>{
  const bangumi={...ranma,aliases:[ranma.id],mal_id:undefined};
  const mal={
    id:'mal-63801',kind:'anime',title:'らんま1/2 (2024) 第3期',
    original_title:'らんま1/2 (2024) 第3期',date:'2026-10-03',
    aliases:['mal-63801','anilist-209872'],mal_id:63801,
    ratings:[{source:'AniList',value:78}]
  };
  const merged=core.mergeAnimeCatalog({
    works:{[bangumi.id]:bangumi,[mal.id]:mal},aliases:{}
  });
  assert.equal(merged.aliases['mal-63801'],'bangumi-637802');
  assert.equal(merged.aliases['anilist-209872'],'bangumi-637802');
  const w=merged.works['bangumi-637802'];
  assert.ok(w);assert.equal(w.title,'乱马1/2 第三季');
  assert.equal(w.mal_id,63801);
  assert.equal(merged.works['mal-63801'],undefined);
  assert.ok(w.ratings.some(x=>x.source==='Bangumi'&&x.value===7.5));
  assert.ok(w.ratings.some(x=>x.source==='AniList'&&x.value===78));
});

test('different seasons, remake years, kind and MAL IDs never join',()=>{
  const works={
    'bangumi-11':{id:'bangumi-11',title:'作品 第2期',date:'2026-10-01',kind:'anime'},
    'mal-12':{id:'mal-12',title:'作品 第3期',date:'2026-10-01',kind:'anime'},
    'mal-13':{id:'mal-13',title:'作品 第2期',date:'2022-10-01',kind:'anime'},
    'mal-14':{id:'mal-14',title:'其他作品 第2期',date:'2026-10-01',kind:'anime'},
    'mal-15':{id:'mal-15',title:'作品 第2期',date:'2026-10-01',kind:'movie'},
    'mal-21':{id:'mal-21',title:'Other Title 第3期',date:'2026-10-01',kind:'anime',mal_id:21},
    'mal-22':{id:'mal-22',title:'Other Title 第3期',date:'2026-10-01',kind:'anime',mal_id:22}
  };
  const joined=core.mergeAnimeCatalog({works,aliases:{}});
  assert.equal(Object.keys(joined.works).length,Object.keys(works).length);
});

test('Blue Box season 2 bridges Bangumi and MAL without linking season 1',()=>{
  const works={
    'bangumi-11':{id:'bangumi-11',kind:'anime',date:'2024-10-03',
      title:'青之箱 第一季',original_title:'アオのハコ'},
    'bangumi-548156':{id:'bangumi-548156',kind:'anime',date:'2026-10-04',
      title:'青之箱 第二季',original_title:'アオのハコ Season 2'},
    'mal-61323':{id:'mal-61323',kind:'anime',date:'2026-10-04',
      title:'アオのハコ Season２',mal_id:61323,aliases:['mal-61323','anilist-189123']}
  };
  const merged=core.mergeAnimeCatalog({works,aliases:{}});
  assert.equal(merged.aliases['mal-61323'],'bangumi-548156');
  assert.equal(merged.aliases['anilist-189123'],'bangumi-548156');
  assert.equal(merged.works['mal-61323'],undefined);
  assert.ok(merged.works['bangumi-548156']);
  const w=merged.works['bangumi-548156'];
  assert.ok(w.aliases.includes('mal-61323'));
  assert.equal(w.mal_id,61323);
  assert.equal(core.resolve({id:'mal-61323'},merged),w.id);
  assert.equal(core.resolve({id:'bangumi-11'},merged),'bangumi-11');
  assert.ok(merged.works['bangumi-11']);
});

test('Current anime titles and provider aliases resolve to the same edition',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/media-intel.json',import.meta.url),'utf8'));
  const catalog=core.catalog(data);
  const merged=core.mergeAnimeCatalog(catalog);
  const anime=Object.values(catalog.works).filter(w=>w.kind==='anime');
  assert.ok(anime.length>0);
  for(const work of anime){
    const canonical=core.resolve({id:work.id},merged);
    assert.equal(merged.works[canonical]?.kind,'anime',work.id);
    for(const id of work.aliases||[]){
      assert.equal(core.resolve({id},merged),canonical,id);
    }
  }
});

test('Archived anime news stays verified across calendar rotations',()=>{
  const news=JSON.parse(readFileSync(new URL('../data/media-anime-news.json',import.meta.url),'utf8'));
  // Archived works need not be airing. Newly added works may still lack news.
  let multilingual=false;
  for(const [id,item] of Object.entries(news.items)){
    assert.equal(item.workId,id);
    assert.equal(item.kind,'anime',id);
    const rows=item.articles;
    assert.ok(rows.every(x=>x.url.startsWith('https://')&&x.titleMatchVerified===true),id);
    if(rows.some(x=>x.language==='zh')&&rows.some(x=>['ja','en','ko'].includes(x.language))){
      multilingual=true;
    }
  }
  assert.ok(multilingual,'expected verified Chinese and international coverage');
});
