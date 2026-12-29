// Regression: real directory renderer at phone/tablet/desktop sizes, with local fixtures.
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve(import.meta.dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!path.startsWith(root+'/'))throw Error();res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(path))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const width of [320,360,390,430,768,1280]){
  const context=await browser.newContext({viewport:{width,height:900}});
  let correctionPayload,custom='';const rawRequests=[],profileRequests=[];
  const fixture=[{name:'Omega',catalogKey:'omega',nature:'公费服',state:'正常运营',movies:13477,series:20117,wikiHonorTags:['三幻神'],summary:'用于验证按需加载的详情资料'},{name:'长数字排版测试',catalogKey:'长数字排版测试',contents:['电影'],registration:'开放申请',movies:100000000,series:99999999,episodes:100000000,moviesWithVersions:100000000,seriesWithVersions:100000000,episodesWithVersions:100000000,statsDate:'2026-11-28'},{name:'历史统计展示测试',catalogKey:'历史统计展示测试',reportedMovies:7374,reportedSeries:1234,reportedEpisodes:56789,statsDate:'2026-10-01',historicalStats:true,publicStats:{movies:7374,series:1234,episodes:56789,date:'2026-10-01',method:'unspecified',sourceName:'测试来源名称',sourceUrl:'https://example.com/source'}}];
  const shelfRows=[
   {k:'alpha',title:'Alpha',star:true,stage:1,cost:98,due:'2030-01-01',watched:null},
   {k:'beta',title:'Beta',star:false,stage:3,cost:188,due:null,watched:null},
   {k:'solo',title:'Solo',star:true,stage:0,cost:null,due:null,watched:null}
  ];
  let practiced=false,seen=false,inboxRead=false,worn=[];
  let pic=0,proof='',reviewed=false;
  let reported=null,voted=false,accepted=false,asked=false;
  let forumPost,forumReply,reason='';
  let pageReads=0,feedReads=0,ratingReads=0,releasePage,releaseRating;
  let blockPage=new Promise(done=>{releasePage=done});
  let blockRating=new Promise(done=>{releaseRating=done});
  await context.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(/\/assets\/data\/emby-(atlas|telegram|statistics)\.json$/.test(url.pathname))rawRequests.push(url.pathname);
   if(url.pathname.endsWith('/functions/v1/wiki-catalog')){
    const mode=url.searchParams.get('mode');
    const feature=url.searchParams.get('feature');
    if(feature==='compare')return route.fulfill({json:{ok:true,feature,data:{omega:{verified:[4,4,4,5,4],good:3,n:4}}}});
    if(feature==='history')return route.fulfill({json:{ok:true,feature,events:[{t:'2026-11-28',labels:['开始记录']}]}});
    if(feature==='feed')return route.fulfill({json:{ok:true,feature,rows:[{key:'omega',date:'2026-11-28',label:'档案更新',name:'Omega'}]}});
    if(feature==='ranks'||feature==='match'){
     const row={key:'omega',name:'Omega',score:4.2,value:4.2,weight:4.16,count:2,nature:'公费服',reg:'开放注册',verified:true,why:['正常运营'],cautions:[]};
     const rows=url.searchParams.get('kind')==='network'?[]:[row];
     return route.fulfill({json:{ok:true,feature,rows,total:rows.length}});
    }
    if(mode==='page'){
     pageReads++;
     if(width===390){
      assert.equal(url.searchParams.get('forceFunctionRegion'),'ap-southeast-1');
      await blockPage;
     }
     const query=(url.searchParams.get('q')||'').toLowerCase();
     let rows=fixture.filter(x=>(x.name+' '+(x.summary||'')).toLowerCase().includes(query));
     const nature=url.searchParams.get('nature'),state=url.searchParams.get('state');
     if(nature)rows=rows.filter(x=>x.nature===nature);if(state)rows=rows.filter(x=>x.state===state);
     if(url.searchParams.get('stats')==='1')rows=rows.filter(x=>x.movies!=null||x.reportedMovies!=null);
     if(url.searchParams.get('saved')==='1'){const keys=JSON.parse(url.searchParams.get('ids')||'[]');rows=rows.filter(x=>keys.includes(x.catalogKey)||keys.includes(x.id))}
     const p=Math.max(1,Math.min(Math.ceil(rows.length/12)||1,Number(url.searchParams.get('page'))||1));
     return route.fulfill({json:{ok:true,partial:false,page:p,pageSize:12,total:rows.length,overview:{all:fixture.length,operating:1,community:0,sponsored:1},hidden:[],items:rows.slice((p-1)*12,p*12).map(({summary,publicStats,...rest})=>rest)}});
    }
    if(mode==='directory')return route.fulfill({json:{ok:true,partial:false,items:fixture.map(({summary,publicStats,...rest})=>rest)}});
    if(mode==='search')return route.fulfill({json:{ok:true,keys:fixture.filter(x=>(x.name+' '+(x.summary||'')).toLowerCase().includes((url.searchParams.get('q')||'').toLowerCase())).map(x=>x.catalogKey)}});
    const key=url.searchParams.get('key');profileRequests.push(key);const item=fixture.find(x=>x.catalogKey===key);return route.fulfill({status:item?200:404,json:{ok:!!item,item,partial:false}});
   }
   if(url.pathname==='/emby-wiki-feed')return route.fulfill({json:{ok:true,items:[{name:'Omega',nature:'公费服',state:'正常运营',movies:13477,series:20117},{name:'长数字排版测试',movies:100000000,series:99999999,episodes:100000000,moviesWithVersions:100000000,seriesWithVersions:100000000,episodesWithVersions:100000000,statsDate:'2026-11-28'},{name:'历史统计展示测试',publicStats:{movies:7374,series:1234,episodes:56789,date:'2026-10-01',method:'unspecified',sourceName:'测试来源名称',sourceUrl:'https://example.com/source'}}]}});
   if(url.pathname==='/emby-wiki-catalog-feed')return route.fulfill({json:{ok:true,items:[]}});
   if(url.pathname==='/auth/v1/otp')return route.fulfill({json:{}});
   if(url.pathname==='/auth/v1/verify')return route.fulfill({json:{access_token:'local-fixture',expires_in:3600,user:{email_confirmed_at:'verified'}}});
   if(url.pathname==='/rest/v1/rpc/wiki_fellow'){
    const {op,p}=route.request().postDataJSON();
    if(op==='wear')worn=p.titles;
    if(op==='seen')inboxRead=p.until==='2026-12-21T00:00:00Z';
    if(op==='mail'&&!inboxRead)return route.fulfill({json:{until:'2026-12-21T00:00:00Z',total:1,items:[{k:'alpha',title:'Alpha',label:'线路信息变化',t:'2026-12-20T00:00:00Z'}]}});
    return route.fulfill({json:op==='medals'?{won:['初入仙途'],worn,stats:{}}:{items:[],total:0}});
   }
   if(url.pathname==='/rest/v1/rpc/wiki_monthly_roll')return route.fulfill({json:{period:'2026-12',items:[{nickname:'月榜测试',level:2}]}});
   if(url.pathname==='/rest/v1/rpc/wiki_journey'){
    const {op,k}=route.request().postDataJSON();
    if(op==='portrait')pic=Number(k);
    if(op==='annual')return route.fulfill({json:{year:k==='previous'?2025:2026,months:k==='previous'?[]:[{mo:3,reviews:1,threads:2,points:5}]}});
    return route.fulfill({json:{portrait:pic,ascend:false,level:3}});
   }
   if(url.pathname==='/rest/v1/rpc/wiki_community'){
    const {cmd,s,p}=route.request().postDataJSON();
    if(cmd==='report'||cmd==='pulse'){
     if(cmd==='report')reported=p.choices;
     return route.fulfill({json:{total:reported?1:0,mine:reported,stats:reported?[{key:'player',value:reported.player,n:1}]:[]}});
    }
    if(cmd==='photo')return route.fulfill({json:{image:forumPost.image}});
    if(cmd==='post'||cmd==='forum_publish'){
     if(p.kind==='talk'&&!s){if(p.id)forumReply=p;else forumPost=p}
     asked=p.kind==='ask';return route.fulfill({json:{status:'live'}})}
    if(cmd==='vote')voted=true;
    if(cmd==='accept')accepted=true;
    const base={nickname:'用户',created:'2026-12-22',server:s,status:'live',replies:1};
    if(['forum','myforum'].includes(p.mode)||p.id==='forum1'){
     const items=forumPost?[{...base,...forumPost,has_image:!!forumPost.image,nickname:forumPost.anonymous?'匿名道友':'用户',id:'forum1',replies:+!!forumReply,own:true}]:[];
     if(forumReply&&p.id)items.push({...base,...forumReply,parent:'forum1',id:'reply1'});
     return route.fulfill({json:{items,admin:true,topics:items.length}});
    }
    const q={...base,id:'q',kind:'ask',body:'求助测试问题',own:true,solved:accepted};
    const poll={...base,id:'p',kind:'poll',body:'投票测试',options:['本周','下周'],vote:voted?0:null,owner:true,counts:voted?{'0':1}:{}};
    const items=s?[poll]:p.mode==='thread'?[q,{...base,id:'a',kind:'answer',body:'测试解答',best:accepted}]:[q];
    return route.fulfill({json:{admin:true,leader:!!s,certified:!!s,items}});
   }
   if(url.pathname==='/rest/v1/rpc/wiki_dao'){
    const {op}=route.request().postDataJSON();
    if(op==='steward')return route.fulfill({json:{status:'draft',code:'test-key'}});
    if(op==='apply_steward'){
     const evidence=JSON.parse(route.request().postDataJSON().val);
     reason=evidence.reason;proof=evidence.jpg;
     return route.fulfill({json:{status:'pending'}});
    }
    if(op==='stewards')return route.fulfill({json:reviewed?[]:[{id:'test',server:'omega',changed:'2026-01-01',status:'pending',has_image:true}]});
    if(op==='steward_proof')return route.fulfill({json:{jpg:proof}});
    if(op==='steward_approve'){reviewed=true;return route.fulfill({json:{ok:true}})}
    if(op==='ledger')return route.fulfill({json:[{server:'omega',pts:3,ts:'2026-11-11'}]});
    if(op==='practice')practiced=true;
    if(op==='seen')seen=true;
    return route.fulfill({json:{days:practiced?7:6,streak:1,done:practiced,messages:[{id:'1',server:'omega',nickname:'测试',body:'测试回信',ts:'2026-12-01',unread:!seen}]}});
   }
   if(url.pathname==='/rest/v1/wiki_shelf'){
    const req=route.request();
    if(req.method()==='POST'){
     for(const item of req.postDataJSON())Object.assign(shelfRows.find(v=>v.k===item.k),item);
    }
    if(req.method()==='DELETE'){
     const i=shelfRows.findIndex(v=>'eq.'+v.k===url.searchParams.get('k'));
     assert.ok(i>=0);shelfRows.splice(i,1);
    }
    return route.fulfill({json:shelfRows});
   }
   if(url.pathname.endsWith('/functions/v1/wiki-comments')){
    if(url.searchParams.has('server')||url.searchParams.has('config'))feedReads++;
    if(width===390&&url.searchParams.get('ratings')==='1'){ratingReads++;await blockRating}
    if(url.searchParams.get('honors')==='1')return route.fulfill({json:{ok:true,items:[{nickname:'光影藏家',level:5},{nickname:'星河',level:3}]}});
    if(route.request().method()==='POST'){
     const op=route.request().postDataJSON().action;
     if(op==='profile')return route.fulfill({json:{ok:true,name:custom||'ab****@',admin:!!custom,custom:!!custom}});
     if(op==='rename'){
      const nick=route.request().postDataJSON().nickname;
      if(nick==='重复')return route.fulfill({status:409,json:{ok:false,error:'此昵称已占用'}});
      custom=nick;return route.fulfill({json:{ok:true,name:custom,custom:true,admin:false}});
     }
     if(op==='merit')return route.fulfill({json:{ok:true,merit:{reviews:5,threads:3,grantedRealm:width===390?5:null}}});
     if(op==='reply')return route.fulfill({json:{ok:true,status:'pending'}});
     return route.fulfill({json:{ok:true,item:null}});
    }
    if(url.searchParams.get('server')==='omega')return route.fulfill({json:{ok:true,enabled:true,review_count:0,rating_count:0,items:[],trend:[{month:'2026-11',n:1,score:4},{month:'2026-12',n:2,score:4.5}],history:{count:1,score:4,items:[{replies:[{nickname:'测试服主',official:true,date:'2026-12-01',body:'已处理'}],nickname:'历史测试',thread:'12',body:'测试反馈',usage_period:'一个月'}]}}});
    if(url.searchParams.get('ratings')==='1')return route.fulfill({json:{ok:true,enabled:true,ratings:{omega:{score:4.2,count:2,verified:false,history:{score:4.2,count:2}}},alerts:{omega:3}}});return route.fulfill({json:{ok:true,enabled:true,review_count:0,rating_count:0,scores:null,distribution:[0,0,0,0,0],items:[]}})}
   if(url.pathname==='/emby-wiki-correction'){correctionPayload=route.request().postDataJSON();return route.fulfill({json:{ok:true,id:correctionPayload.id,status:'pending'}})}
   if(url.hostname==='127.0.0.1')return route.continue();
   return route.abort();
  });
  const page=await context.newPage();
  page.on('pageerror',error=>console.error('Wiki page error at '+width+'px',error.message));
  const base=`http://127.0.0.1:${server.address().port}`;
  const url=base+'/emby-wiki.html';
  await page.goto(width===320?base+'/index.html#emby-wiki':url,{waitUntil:'commit'});
  await page.waitForURL(url);
  if(width===390){
   const intro=page.locator('#wiki-intro');
   await page.locator('.wk-directory-skeleton').first().waitFor({state:'attached'});
   assert.ok(await intro.isVisible(),'Keep the intro over the empty directory');
   const top=()=>page.locator('#wiki-list').evaluate(n=>Math.round(n.getBoundingClientRect().top));
   const before=await top();releasePage();
   const first=page.locator('.wk-directory-action').first();
   await first.waitFor({state:'attached'});
   assert.ok(await intro.isVisible()&&!await first.isVisible(),'Keep cards hidden until historical scores arrive');
   assert.ok(before<360&&Math.abs(before-await top())<=1,'Loading the directory must not displace the first card');
   releaseRating();
   await first.waitFor();
   assert.equal(await intro.count(),0);
   assert.ok(await page.getByText('历史 2条',{exact:true}).isVisible());
   await page.getByText('24h · 3 人反馈异常',{exact:true}).waitFor();
   assert.equal(pageReads,1,'Cold load must reuse the preloaded directory');
   assert.equal(ratingReads,1,'Cold load must reuse the preloaded scores');
   blockPage=new Promise(done=>{releasePage=done});
   await page.reload({waitUntil:'domcontentloaded'});
   await first.waitFor();
   assert.equal(await page.locator('#wiki-list').getAttribute('aria-busy'),'true','Saved landing cards render before revalidation');
   const cached=await first.elementHandle();releasePage();
   await page.locator('#wiki-list[aria-busy=false]').waitFor();
   assert.ok(await cached.evaluate(n=>n.isConnected),'Identical live data preserves cached cards');
   assert.equal(pageReads,2);
   assert.equal(ratingReads,2);
   // Even with a warm directory, allow a slow summary a short head start.
   blockRating=new Promise(done=>{releaseRating=done});
   await page.reload({waitUntil:'domcontentloaded'});
   await first.waitFor({state:'attached'});
   assert.ok(await intro.isVisible());
   await first.waitFor({timeout:5000});
   assert.equal(await intro.count(),0,'Unresponsive ratings must not lock the page');
   await first.focus();const initial=await first.elementHandle();
   releaseRating();
   await page.getByText('历史 2条',{exact:true}).waitFor();
   assert.ok(await initial.evaluate(n=>n.isConnected&&document.activeElement===n),'Late ratings preserve focused cards');
   assert.equal(ratingReads,3);
  }
  await page.locator('.wk-directory-card').first().waitFor();
  const dock=page.locator('.ly-dock');
  assert.equal(await dock.isVisible(),width<=760);
  if(width<=760){
   assert.equal(await dock.getByRole('button').count(),5);
   assert.ok(await dock.evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().bottom<=innerHeight));
  }
  const board=page.locator('.ly-roll');
  assert.equal(await board.isVisible(),false);
  const shortcut=(desktop,mobile)=>width<=760?dock.getByRole('button',{name:'前往'+mobile,exact:true}):page.getByRole('button',{name:desktop,exact:true});
  const tools=page.locator('.ly-shelf');
  await page.locator('#lx-find').click();
  assert.ok(await page.getByRole('dialog',{name:'寻仙阁 · 智能选服'}).isVisible());
  await tools.getByLabel('使用地区').selectOption('江西');
  if(width===390){
   await tools.getByLabel('运营商',{exact:true}).selectOption('电信');
   await tools.getByLabel(/在本机记住条件/).check();
  }
  await tools.getByRole('button',{name:'开始匹配'}).click();
  await tools.locator('.lx-rank-row').getByText('Omega',{exact:true}).waitFor();
  const matchName=tools.locator('.lx-rank-row').getByText('Omega',{exact:true});
  await matchName.hover();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.lx-rank-row .lx-title b')).color==='rgb(255, 255, 255)',null,{timeout:3000});
  assert.ok(await tools.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await tools.locator('header button').click();
  await page.locator('#lx-network').click();
  await tools.getByText('还没有满 3 人的反馈').waitFor();
  if(width===390){
   assert.equal(await tools.getByLabel('地区',{exact:true}).inputValue(),'江西');
   assert.equal(await tools.getByLabel('运营商',{exact:true}).inputValue(),'电信');
   await tools.locator('header button').click();
   await page.locator('#lx-find').click();
   assert.equal(await tools.getByLabel('使用地区').inputValue(),'江西');
   await tools.getByRole('button',{name:'重置'}).click();
   assert.equal(await tools.getByLabel('使用地区').inputValue(),'');
   assert.equal(await page.evaluate(()=>localStorage.getItem('liangyou-emby:finder:1')),null);
  }
  await tools.locator('header button').click();
  await shortcut('天机榜','天机榜').click();
  await tools.getByText(/加权 4.16/).waitFor();
  assert.ok(await tools.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await tools.getByRole('button',{name:'良友仙榜 ›'}).click();
  assert.equal(await dock.isVisible(),false);
  await board.getByText('光影藏家').waitFor();
  await board.locator('.ly-roll-list').getByText('星河',{exact:true}).waitFor();
  await board.locator('.ly-roll-list').getByText('化神').waitFor();
  assert.ok(await board.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  assert.equal(await board.locator('.ly-switch,.ly-gallery').count(),0);
  assert.equal(await board.locator('.ly-roll-list > .ly-seat').count(),38);
  assert.equal(await board.getByText('原住民',{exact:true}).count(),36);
  assert.equal(await board.getByText('良友阁',{exact:true}).count(),2);
  assert.equal(await board.locator('.ly-seat').first().locator('.ly-guild').innerText(),'良友阁');
  assert.equal(await board.getByText('NPC',{exact:true}).count(),0);
  assert.ok(await board.locator('.ly-seat').evaluateAll(rows=>rows.every(row=>row.scrollWidth<=row.clientWidth+1)));
  assert.equal(await board.locator('.ly-roll-list .ly-seat').nth(4).locator('b').innerText(),'星河');
  const samples=await board.locator('.ly-seat:has(.ly-fiction) b').evaluateAll(els=>els.map(el=>el.firstChild.textContent));
  assert.equal(new Set(samples).size,samples.length);
  for(const size of [1,2,3,4,5,6])assert.ok(samples.some(n=>n.length===size));
  await board.getByText('本月仙榜',{exact:true}).click();
  await board.getByText('月榜测试').waitFor();
  assert.equal(await board.locator('.ly-seat').count(),1);
  await board.getByText('总榜',{exact:true}).click();
  await board.getByText('光影藏家').waitFor();
  await board.locator('summary').click();
  await board.getByText('60 分',{exact:true}).waitFor();
  if(width<=760)assert.ok(await board.evaluate(e=>Math.abs(e.getBoundingClientRect().bottom-innerHeight)<2));
  await board.getByRole('button',{name:'关闭仙榜'}).click();
  assert.equal(await board.isVisible(),false);
  assert.deepEqual(await page.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>a.href)),[base+'/emby-wiki-submit.html']);
  assert.equal(await page.locator('.site-header,#ly-discover,#library').count(),0);
  assert.equal(await page.locator('#wiki-sort').inputValue(),'name');
  assert.equal(profileRequests.length,0,'Directory does not retrieve detailed profiles');
  assert.equal(await page.locator('#wiki-advanced-filters').isVisible(),false);
  await page.locator('#wiki-filter-toggle').click();assert.equal(await page.locator('#wiki-advanced-filters').isVisible(),true);assert.ok(await page.locator('#wiki-sort option[value=rating]').count());await page.locator('#wiki-filter-toggle').click();
  await page.locator('#wiki-search').fill('Omega');
  assert.equal(await dock.isVisible(),false);
  await page.waitForFunction(()=>document.querySelectorAll('.wk-directory-card').length===1&&document.querySelector('.wk-directory-action')?.textContent==='Omega'&&document.getElementById('wiki-list').getAttribute('aria-busy')==='false');
  await page.locator('#wiki-overview button').nth(1).click();
  await page.waitForFunction(()=>new URL(location.href).searchParams.get('state')==='正常运营');
  assert.equal(await page.locator('#wiki-search').inputValue(),'Omega');
  assert.equal(await page.locator('#wiki-state').inputValue(),'正常运营');
  await page.locator('#wiki-overview button').nth(1).click();
  await page.waitForFunction(()=>!new URL(location.href).searchParams.has('state'));
  const honorCard=page.getByRole('button',{name:'查看 Omega 的完整档案',exact:true});
  await honorCard.waitFor();
  // The profile action and star/compare controls are independent sibling buttons.
  const card=page.getByRole('article').filter({has:honorCard});
  const badges=await card.locator('.wk-directory-badges').evaluate(n=>({right:n.getBoundingClientRect().right,items:[...n.children].map(x=>({text:x.textContent,y:x.getBoundingClientRect().top+x.getBoundingClientRect().height/2,right:x.getBoundingClientRect().right}))}));
  assert.deepEqual(badges.items.map(x=>x.text),['公费服','正常运营','三幻神']);
  assert.ok(badges.items.every(x=>Math.abs(x.y-badges.items[0].y)<2&&x.right<=badges.right+1),`${width}px honor badge wraps or clips: ${JSON.stringify(badges)}`);
  await card.getByRole('button',{name:'加入对比 Omega',exact:true}).click();
  assert.equal(await dock.isVisible(),false);
  await page.locator('#wiki-search').fill('长数字排版测试');
  await page.waitForFunction(()=>document.querySelectorAll('.wk-directory-card').length===1&&document.querySelector('.wk-directory-action')?.textContent==='长数字排版测试'&&document.getElementById('wiki-list').getAttribute('aria-busy')==='false');
  await page.getByRole('button',{name:'查看 长数字排版测试 的完整档案',exact:true}).waitFor();
  await page.getByRole('button',{name:'加入对比 长数字排版测试',exact:true}).click();
  await page.locator('#wiki-compare').click();
  const comparison=page.getByRole('dialog',{name:'服务器对比'});
  await comparison.locator('thead th').first().waitFor();
  assert.deepEqual(await comparison.locator('thead th').allTextContents(),['项目','Omega','长数字排版测试']);
  assert.ok((await comparison.innerText()).includes('100,000,000'));
  await comparison.locator('.lx-radar').waitFor();
  if(width===390){
   await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.link=s}},configurable:true}));
   await comparison.getByRole('button',{name:'复制对比链接'}).click();
   const link=new URL(await page.evaluate(()=>window.link));
   assert.deepEqual([...link.searchParams],[['compare','omega'],['compare','长数字排版测试']]);
   const shared=await context.newPage();
   await shared.goto(link.href);
   await shared.locator('.wk-table thead th').first().waitFor();
   assert.deepEqual(await shared.locator('.wk-table thead th').allTextContents(),['项目','Omega','长数字排版测试']);
   await shared.close();
   await page.evaluate(()=>delete navigator.clipboard);
  }
  await comparison.getByRole('button',{name:'只看差异'}).click();
  await comparison.getByRole('button',{name:'查看全部'}).click();
  await comparison.getByRole('button',{name:'生成对比海报'}).click();
  await comparison.getByAltText('服务器对比海报').waitFor();
  await comparison.getByRole('button',{name:'关闭档案'}).click();
  await page.locator('#wiki-clear').click();
  const metrics=await page.locator('.wk-directory-count>strong').evaluateAll(nodes=>nodes.map(n=>({text:n.textContent,width:n.clientWidth,scroll:n.scrollWidth,overflow:getComputedStyle(n).overflow,whiteSpace:getComputedStyle(n).whiteSpace})));
  assert.deepEqual(metrics.map(x=>x.text),['100,000,000','99,999,999','—']);
  for(const n of metrics)assert.ok(n.scroll<=n.width+1,`${width}px card clipped: ${JSON.stringify(n)}`);
  await page.getByRole('button',{name:'查看 长数字排版测试 的完整档案',exact:true}).click();
  await page.locator('.wk-profile-tabs button').first().waitFor();
  assert.equal(await page.locator('.wk-profile-tabs button').count(),4);
  if(width===390)assert.equal(feedReads,0,'Opening a profile does not load reviews or login settings');
  await page.getByRole('button',{name:'加入我的 · 使用与账本'}).click();
  await page.locator('.ly-shelf input[type=email]').waitFor();
  await page.locator('.ly-shelf header button').click();
  await page.locator('.wk-profile-tab[data-tab=stats]').click();
  await page.getByText('档案时间轴',{exact:true}).click();
  await page.getByText('开始记录',{exact:true}).waitFor();
  const detail=await page.locator('.wk-version-row strong').evaluateAll(nodes=>nodes.map(n=>({text:n.textContent,width:n.clientWidth,scroll:n.scrollWidth,wrap:getComputedStyle(n).whiteSpace})));
  for(const n of detail){assert.ok(n.scroll<=n.width+1,`${width}px detail clipped`);assert.equal(n.wrap,'nowrap')}
  await page.getByRole('button',{name:'关闭档案',exact:true}).click();
  if(width===390){
   await page.locator('#wiki-recent').click();
   await tools.locator('.lx-event').filter({hasText:'长数字排版测试'}).waitFor();
   await tools.getByRole('button',{name:'清空足迹'}).click();
   await tools.getByRole('button',{name:'暂停记录'}).click();
   assert.equal(await tools.locator('.lx-event').count(),0);
   await tools.locator('header button').click();
  }
  await page.locator('#wiki-search').fill('历史统计展示测试');
  await page.waitForFunction(()=>document.querySelectorAll('.wk-directory-card').length===1&&document.querySelector('.wk-directory-action')?.textContent==='历史统计展示测试'&&document.getElementById('wiki-list').getAttribute('aria-busy')==='false');
  await page.getByRole('button',{name:'查看 历史统计展示测试 的完整档案',exact:true}).click();
  await page.locator('.wk-profile-tab[data-tab=stats]').click();
  assert.equal(await page.locator('.wk-profile-tab[data-tab=rules]').count(),0);
  assert.equal(await page.locator('.wk-profile-tab[data-tab=reviews]').count(),1);
  const body=await page.locator('#wiki-detail').innerText();
  assert.ok(body.includes('7,374')&&body.includes('2026-10-01'));
  assert.ok(!body.includes('资料来源')&&!body.includes('测试来源名称')&&!body.includes('原始消息'));
  assert.equal(await page.locator('#wiki-detail a[href="https://example.com/source"]').count(),0);
  await page.locator('.wk-correction-link').click();
  await page.waitForURL(u=>u.pathname==='/emby-wiki-edit.html'&&u.searchParams.get('emby')==='历史统计展示测试');
  await page.locator('#correction-name').waitFor();
  assert.equal(await page.locator('#correction-name').inputValue(),'历史统计展示测试');
  assert.equal(await page.locator('[id="correction-stats.reportedMovies"]').inputValue(),'7374');
  const originalSummary=await page.locator('#correction-summary').inputValue();
  assert.equal(await page.locator('#edit-submit').isDisabled(),true);
  await page.locator('#correction-summary').fill('测试纠错简介');
  assert.deepEqual(await page.locator('#edit-role option').allTextContents(),['请选择','腐竹本人','管理员','普通用户','资料整理者']);
  await page.locator('#edit-nickname').fill('纠错测试用户');
  await page.locator('#edit-role').selectOption('普通用户');
  await page.locator('#edit-confirm').check();
  await page.locator('#edit-submit').click();
  await page.getByText('修改已提交，等待管理员审核。',{exact:false}).waitFor();
  assert.equal(correctionPayload.key,'历史统计展示测试');
  assert.deepEqual(correctionPayload.changes,{summary:'测试纠错简介'});
  assert.deepEqual(correctionPayload.before,{summary:originalSummary});
  assert.equal(correctionPayload.nickname,'纠错测试用户');assert.equal(correctionPayload.role,'普通用户');
  await page.locator('#edit-back').click();
  await page.waitForURL(u=>u.pathname==='/emby-wiki.html');
  await page.locator('#wiki-detail-close').click();
  await page.locator('.wk-head a').click();
  await page.waitForURL(base+'/emby-wiki-submit.html');
  await page.locator('#wiki-name').waitFor();
  const links=await page.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>a.href));
  assert.ok(links.length>=2&&links.every(href=>href===url));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),`${width}px form overflow`);
  await page.locator('.wk-back').click();
  await page.waitForURL(url);
  await page.locator('.wk-directory-card').first().waitFor();
  assert.ok(profileRequests.includes('omega')&&profileRequests.includes('历史统计展示测试'),'Details are fetched individually');
  assert.equal(rawRequests.length,0,'Public raw catalog files are not fetched');
  await page.goto(base+'/emby-wiki.html#realms=Preview');
  await shortcut('天机榜','天机榜').waitFor();
  assert.equal(await board.isVisible(),false);
  const modal=page.locator('.ly-shelf');
  await shortcut('个人中心','我的').click();
  await modal.locator('input[type=email]').fill('ab@example.invalid');
  await modal.getByRole('button',{name:'发送验证码'}).click();
  await modal.getByText('验证码发送请求已受理',{exact:false}).waitFor();
  await modal.locator('input[inputmode=numeric]').fill('12345678');
  await modal.getByRole('button',{name:'验证并登录'}).click();
  await modal.waitFor({state:'hidden'});
  await page.getByText('ab****@',{exact:true}).waitFor();
  await page.getByRole('button',{name:'个人中心'}).click();
  await modal.getByText('个人洞府',{exact:true}).waitFor();
  const cards=modal.locator('.ly-item');
  const section=name=>modal.locator('.ly-tabs').getByRole('button',{name,exact:true}).click();
  await section('提醒');
  await modal.getByText(/Alpha · 线路信息变化/).waitFor();
  await modal.getByRole('button',{name:'全部标为已读'}).click();
  await modal.getByText(/关注的服暂无新提醒/).waitFor();
  assert.ok(inboxRead);
  await section('收藏');
  await modal.getByText('展开修行档案 ↓').click();
  await modal.getByText('佩戴成就 · 最多 3 枚').click();
  const medalChoices=modal.locator('.lx-medal');
  await medalChoices.first().waitFor();
  assert.equal(await medalChoices.count(),8);
  assert.equal(await medalChoices.nth(1).isDisabled(),true);
  await medalChoices.first().click();
  await modal.getByRole('button',{name:'保存佩戴'}).click();
  await modal.getByText(/已保存，下次打开评价时生效/).waitFor();
  assert.deepEqual(worn,['初入仙途']);
  await modal.getByText('收起修行档案 ↑').click();
  assert.equal(await cards.count(),2);
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await modal.getByLabel('搜索个人记录').fill('ALP');
  assert.equal(await cards.count(),1);
  await modal.getByRole('button',{name:'取消收藏 Alpha'}).click();
  await modal.getByText('已取消收藏',{exact:true}).waitFor();
  assert.equal(shelfRows[0].cost,98);assert.equal(shelfRows[0].due,'2030-01-01');
  assert.equal(shelfRows[0].stage,1);assert.equal(shelfRows[0].star,false);
  await modal.getByText('清除筛选').click();
  await modal.getByRole('button',{name:'取消收藏 Solo'}).click();
  await modal.getByText('我的收藏 · 0 台').waitFor();
  assert.equal(shelfRows.length,2);
  await section('服库');
  await modal.getByLabel('记录排序').selectOption('支出从高到低');
  assert.match(await cards.first().innerText(),/Beta/);
  await modal.getByLabel('使用状态').selectOption('正在使用');
  assert.equal(await cards.count(),1);
  await modal.getByRole('button',{name:'收藏 Alpha'}).click();
  await modal.getByText('已收藏',{exact:true}).waitFor();
  assert.equal(shelfRows[0].star,true);
  await modal.getByLabel('在仙榜展示').check();
  await modal.getByText('已加入仙榜',{exact:false}).waitFor();
  await modal.getByRole('button',{name:'设置',exact:true}).click();
  await modal.getByLabel('公开昵称').fill('重复');
  await modal.getByRole('button',{name:'保存昵称'}).click();
  await modal.getByText('此昵称已占用').waitFor();
  await modal.getByLabel('公开昵称').fill('小良测试');
  await modal.getByRole('button',{name:'保存昵称'}).click();
  await modal.getByText('昵称已更新').waitFor();
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.reload();
  await page.getByText('小良测试',{exact:true}).waitFor();
  const member=page.locator('.ly-member');
  await member.getByText(width===390?'化神期':'金丹期',{exact:true}).waitFor();
  assert.ok(await member.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth));
  assert.equal(await page.locator('.ly-ascended').count(),width===390?1:0);
  await page.getByRole('button',{name:'个人中心'}).click();
  await modal.getByText(width===390?'化神期':'金丹期',{exact:false}).waitFor();
  await modal.getByText('万卷藏经',{exact:true}).click();
  await modal.getByText('全景之眼 · 已达成',{exact:true}).waitFor();
  await modal.getByText(width===390?'道号 · 太初仙尊':'道号 · 玄光真人').waitFor();
  if(width!==390)await modal.getByText('53%',{exact:true}).waitFor();
  await modal.getByText('今日修炼',{exact:true}).click();
  await modal.getByText('七日行者 · 7 天').waitFor();
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await modal.getByText('隐藏成就',{exact:false}).click();
  await modal.getByText('朝夕不辍',{exact:false}).waitFor();
  await modal.getByText('年度修行报告 ›').click();
  await modal.getByText('5 修为',{exact:true}).waitFor();
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await modal.getByText('去年',{exact:true}).click();
  await modal.getByText('这一年还没有计分记录。').waitFor();
  await modal.getByText('‹ 返回洞府').click();
  await modal.getByRole('button',{name:'更换头像'}).click();
  const portraits=modal.locator('.portrait-grid .ly-avatar:not([data-pic="0"])');
  assert.equal(await portraits.count(),4);
  assert.ok(await portraits.evaluateAll(nodes=>nodes.every(n=>['::before','::after'].every(part=>getComputedStyle(n,part).content==='none'))));
  await modal.getByText('青霄',{exact:true}).click();
  await modal.getByText('头像已更新').waitFor();
  assert.equal(await modal.locator('.ly-user .ly-avatar').getAttribute('data-pic'),'1');
  await modal.getByText('传音 · 1 ›').click();
  await modal.getByText('测试回信').waitFor();
  await modal.getByText('全部标为已读').click();
  await modal.getByText('测试回信').waitFor();
  assert.ok(seen);
  await modal.getByText('‹ 返回洞府').click();
  await modal.getByText('贡献记录',{exact:true}).click();
  await modal.getByText('公开评价 +3').waitFor();
  await modal.getByText('‹ 返回洞府').click();
  await page.locator('.ly-shelf').getByRole('button',{name:'推荐',exact:true}).click();
  await page.locator('.ly-shelf').getByRole('button',{name:'查看档案'}).first().click();
  await page.locator('.wk-profile-tab[data-tab=reviews]').click();
  await page.getByText('官方回应',{exact:true}).waitFor();
  await page.getByText('月度评分趋势',{exact:false}).click();
  await page.getByText('4.5 分 · 2 人').waitFor();
  await page.locator('.hall-entries button').first().click();
  await modal.getByText('反馈体验',{exact:true}).click();
  await modal.getByRole('button',{name:'秒开',exact:true}).click();
  await modal.getByText('地区与播放数据 · 自愿填写',{exact:true}).click();
  await modal.getByLabel('所在地区').selectOption('江西');
  await modal.getByText('提交反馈',{exact:true}).click();

  await modal.getByText('反馈已更新').waitFor();
  assert.equal(reported.player,'秒开');assert.equal(reported.region,'江西');
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await modal.locator('header button').click();
  await page.locator('.hall-entries button').last().click();
  await modal.getByText('发布公告或投票',{exact:true}).click();
  await modal.getByLabel('发布类型').selectOption('poll');
  await modal.getByLabel('投票选项').waitFor();
  await modal.getByText('本周 · 0 票').click();
  await modal.getByText('✓ 本周 · 1 票').waitFor();
  assert.ok(voted);
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await modal.locator('header button').click();
  await page.getByText('宗主申请与进度').click();
  const upload=modal.getByLabel('宗主申请截图'),sendProof=modal.getByText('提交审核',{exact:true});
  await upload.waitFor({state:'attached'});
  assert.equal(await modal.locator('input[type=url]').count(),0);
  assert.ok(await sendProof.isDisabled());
  if(width===390){
   await modal.getByLabel('申请理由').fill('长期使用，希望帮助整理更新');
   await sendProof.click();
   await modal.getByText('申请已提交，等待管理员审核。').waitFor();
   assert.ok(reason&&!proof);
   await modal.locator('header button').click();
   await page.getByText('宗主申请与进度').click();
   await upload.waitFor({state:'attached'});
  }
  await upload.setInputFiles({name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('invalid')});
  await modal.getByText('无法读取这张图片',{exact:false}).waitFor();
  assert.ok(await sendProof.isDisabled());
  const png=await page.screenshot();
  await upload.setInputFiles({name:'proof.png',mimeType:'image/png',buffer:png});
  await modal.getByAltText('待提交的证明截图').waitFor();
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await sendProof.click();
  await modal.getByText('申请已提交，等待管理员审核。').waitFor();
  assert.ok(proof.startsWith('/9j/')&&proof.length<=819200);
  await modal.locator('header button').click();
  await page.getByRole('button',{name:'回复',exact:true}).click();
  const replyForm=page.locator('.wk-review-card form');
  await replyForm.getByText('发布昵称 · 小良测试').waitFor();
  await replyForm.locator('textarea').fill('这是测试回复');
  await replyForm.getByRole('button',{name:'提交回复'}).click();
  await page.getByText('回复已提交，等待审核。').waitFor();
  await page.getByRole('button',{name:'关闭档案',exact:true}).click();
  await page.getByRole('button',{name:'个人中心'}).click();
  await modal.getByRole('button',{name:'设置',exact:true}).click();
  await modal.getByRole('button',{name:'宗主审核'}).click();
  const approve=modal.getByRole('button',{name:'任命宗主'});
  assert.ok(await approve.isDisabled());
  await modal.getByText('查看证明图片').click();
  await modal.getByText('放大查看').click();
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  page.once('dialog',dialog=>dialog.accept());
  await approve.click();await modal.getByText('暂无申请。').waitFor();
  assert.ok(reviewed);
  await modal.locator('header button').click();
  assert.equal(await page.locator('.mini-submit + .hall-ask').count(),1);
  assert.equal(await page.locator('.ly-account .forum-open').count(),1);
  await shortcut('论道台','论道').click();
  await modal.getByText('全站动态 · 系统汇总',{exact:true}).click();
  await modal.getByText('Omega · 档案更新',{exact:true}).waitFor();
  await modal.getByText('发布新帖',{exact:true}).click();
  await modal.getByLabel('帖子分类').selectOption('经验');
  await modal.getByLabel('帖子标题').fill('我的观看体验');
  await modal.getByLabel('发布新帖',{exact:true}).fill('这是我的测试观看经验');
  if(width===390){
   await modal.getByLabel('发布身份').selectOption('anonymous');
   await modal.getByLabel('帖子配图').setInputFiles({name:'upload.png',mimeType:'image/png',buffer:png});
   await modal.getByAltText('帖子配图预览').waitFor();
  }
  await modal.getByText('发布帖子',{exact:true}).click();
  await modal.getByText('我的观看体验').waitFor();
  assert.equal(forumPost.category,'经验');
  assert.equal(forumPost.anonymous,width===390);
  if(width===390){
   assert.ok(forumPost.image.startsWith('/9j/')&&forumPost.image.length<=218456);
   await modal.locator('.hall-author').getByText('匿名道友 · 我').waitFor();
  }
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await modal.getByText('查看帖子 · 0').click();
  await modal.getByText('回帖',{exact:true}).click();
  assert.ok(await modal.evaluate(n=>n.classList.contains('reading')&&n.scrollWidth<=n.clientWidth+1));
  if(width===390){
   await modal.getByAltText('帖子配图',{exact:true}).waitFor();
   assert.ok(await modal.getByLabel('发布身份').isDisabled());
  }
  await modal.getByLabel('回帖',{exact:true}).fill('感谢分享体验');
  await modal.getByText('提交回帖',{exact:true}).click();
  await modal.getByText('感谢分享体验').waitFor();
  await modal.locator('header button').click();
  await shortcut('悬赏阁','悬赏').click();
  await modal.getByText('提问',{exact:true}).click();
  await modal.getByLabel('提问',{exact:true}).fill('求助测试问题内容');
  await modal.getByText('提交提问',{exact:true}).click();
  await modal.getByText('已发布',{exact:true}).waitFor();
  assert.ok(asked);
  await modal.getByText('查看回答 · 1').click();
  page.once('dialog',dialog=>dialog.accept());
  await modal.getByText('采纳回答',{exact:true}).click();
  await modal.getByText('已采纳 · +2 修为').waitFor();
  assert.ok(accepted);
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await context.close();console.log(`PASS ${width}px: full card and detail counts`);
 }
}finally{await browser.close();await new Promise(r=>server.close(r))}
