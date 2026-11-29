// Supplement approved submissions without replacing supplied values, including zero.
const empty=value=>value==null||value===''||(Array.isArray(value)&&value.length===0);
const key=name=>String(name||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
// Explicit owner exclusions apply to all feeds, including future submissions.
const excludedNames=new Set(['ash','bbemby','aiemby','alemby','常温西瓜','colaemby','gwai','大西瓜🍉','大西瓜','不吃香菜','爆米花影库','leemby','lemby','佬友记','server','麦当劳mdl','麦当劳mdl公益硬盘服','mdl公益硬盘服','拾光next','瞬影','拾光115','aetrix','ask','embydada','faemby','fworksnetworkemby','gousen','misayaemby','pandatv','pandacine','游骑兵','有趣的灵魂','bigtv','bigtv(bdd)','aytplus','pilipili','cherr','猫窝','见手青emby公益服','憨豆emby普通服']);
const excludedItem=item=>[item.name,...(item.aliases||[])].some(name=>excludedNames.has(key(name).replace(/\s+/g,'').replace(/\uFE0F/g,'')));
const countFields=['movies','series','episodes','moviesWithVersions','seriesWithVersions','episodesWithVersions','others'];
const supplementalFields=['nature','state','contents','qualities','registration','summary','network','pricing','statsNote','extraContent','extraQuality','retention','website','channel','group','bot'];
const hasCounts=item=>countFields.some(k=>!empty(item[k]));
// Keep each public snapshot atomic: its values, method, date and source travel together.
// Two calendar months, clamped to the last day of the target month.
function twoMonthCutoff(now=new Date()){
 const d=new Date(now);const day=d.getUTCDate();
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-2);
 const end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
 d.setUTCDate(Math.min(day,end));return d.toISOString().slice(0,10);
}
function validDate(value){return /^\d{4}-\d{2}-\d{2}$/.test(value||'')&&Number.isFinite(Date.parse(value))}
function preferChahua(item,now=new Date()){
 const s=item.publicStats;
 return s?.sourceName==='茶话档案'&&validDate(s.date)&&validDate(item.statsDate)&&
 item.statsDate<twoMonthCutoff(now)&&s.date>item.statsDate&&
 ['movies','series','episodes'].some(k=>Number.isInteger(s[k])&&s[k]>=0);
}
export function libraryView(item,now=new Date()){
 if(item.catalogStats){const stats=item.catalogStats,view={...item,statsDate:stats.date||'',statsNote:stats.note||'',historicalStats:false,ownerStatsActive:false,movieSupplement:undefined};for(const field of [...countFields,'reportedMovies','reportedSeries','reportedEpisodes'])view[field]=stats[field]??null;return view;}
 // Owner-provided dual-column screenshots outrank older or undated statistics.
 const owner=item.ownerStats;
 if(owner&&validDate(owner.date)&&(!validDate(item.statsDate)||owner.date>=item.statsDate)){
  const view={...item,statsDate:owner.date,statsNote:owner.note||'',historicalStats:false,ownerStatsActive:true};
  for(const field of [...countFields,'reportedMovies','reportedSeries','reportedEpisodes'])view[field]=owner[field]??null;
  // After two months, allow a genuinely newer Chahua snapshot under the existing policy.
  if(!preferChahua(view,now))return view;
  item={...view,ownerStatsActive:false};
 }
 if(!item.publicStats||(hasCounts(item)&&!preferChahua(item,now)))return item;
 const s=item.publicStats;
 const fields=s.method==='includingVersions'?['moviesWithVersions','seriesWithVersions','episodesWithVersions']:s.method==='excludingVersions'?['movies','series','episodes']:['reportedMovies','reportedSeries','reportedEpisodes'];
 const view={...item,statsDate:s.date||'',statsNote:s.note||'',historicalStats:true};
 // Never mix older submitted counts or counting methods into a newer snapshot.
 for(const field of [...countFields,'reportedMovies','reportedSeries','reportedEpisodes'])view[field]=null;
 ['movies','series','episodes'].forEach((k,i)=>view[fields[i]]=s[k]??null);
 return view;
}
export function wikiSources(item){
 if(Array.isArray(item.sources))return item.sources;
 return item.sourceUrl?[{name:item.sourceName||'公开档案',url:item.sourceUrl,reference:item.sourceReference||'',retrievedAt:item.retrievedAt||'',note:item.sourceNote||'',fields:supplementalFields.filter(k=>!empty(item[k]))}]:[];
}
// A dated operating-status observation is independent of the library snapshot.
function mergePublicState(match,source){
 const next=source.publicState;
 if(!next||!next.state||!/^\d{4}-\d{2}-\d{2}$/.test(next.date||''))return;
 const currentDate=String(match.publicState?.date||match.stateVerifiedAt||match.sourceUpdatedAt||match.updatedAt||'').slice(0,10);
 // Preserve explicit later/same-day observations and undated closure reports.
 if(!empty(match.state)&&(currentDate>=next.date||(!currentDate&&['已停服','暂时停服','维护中'].includes(match.state))))return;
 if(!empty(match.state)&&match.state!==next.state)match.previousState={state:match.state,date:currentDate||''};
 match.state=next.state;
 match.publicState={...next};
}
function mergeSources(a,b){
 const byUrl=new Map();
 for(const source of [...a,...b]){
  const id=source.url+'|'+(source.reference||'');
  const old=byUrl.get(id);
  byUrl.set(id,{...source,fields:[...new Set([...(old?.fields||[]),...(source.fields||[])])]});
 }
 return [...byUrl.values()];
}
export function mergeWikiCatalog(approved=[],supplement=[]){
 const result=approved.filter(x=>!excludedItem(x)).map(x=>({...x}));
 const names=new Map();
 for(const item of result)for(const name of [item.name,...(item.aliases||[])])names.set(key(name),item);
 for(const source of supplement){
  if(excludedItem(source))continue;
  const match=[source.name,...(source.aliases||[])].map(key).map(n=>names.get(n)).find(Boolean);
  if(match){
   const before=wikiSources(match);
   mergePublicState(match,source);
   const added=[];
   if(source.ownerStats&&(!match.ownerStats||source.ownerStats.date>=match.ownerStats.date))match.ownerStats={...source.ownerStats};
   if(source.publicStats){
    const old=match.publicStats,next=source.publicStats;
    if(!old||(validDate(next.date)&&validDate(old.date)&&next.date>old.date))match.publicStats={...next};
   }
   for(const field of supplementalFields){
    // An older/unspecified-method note must not accompany newer submitted counts.
    if(field==='statsNote'&&countFields.some(k=>!empty(match[k])))continue;
    if(empty(match[field])&&!empty(source[field])){match[field]=source[field];added.push(field)}
   }
   if(added.length){
    const contributing=wikiSources(source).map(s=>({...s,fields:(s.fields||added).filter(k=>added.includes(k))})).filter(s=>s.fields.length);
    match.sources=mergeSources(before,contributing);
    // Keep legacy attribution intact for consumers that do not read sources yet.
    if(!match.sourceUrl)for(const field of ['sourceName','sourceUrl','sourceReference','sourceUpdatedAt','sourceNote','retrievedAt','sourceEntryIds'])match[field]=source[field];
    match.supplementedFields=[...new Set([...(match.supplementedFields||[]),...added])];
   }
  }else{
   const item={...source};result.push(item);
   for(const name of [source.name,...(source.aliases||[])])names.set(key(name),item);
  }
 }
 // Owner classification policy: a verified paid access/renewal option also counts as 公费服, even when free access exists.
 // Exact edition matches only. Negative statements, generic donations and other editions do not qualify.
 const paidEvidence=new Map([
["charon","https://t.me/s/FreeEmbyGuide/1（历史由公益转收费，仍保留公益渠道）"],
["uhd","https://t.me/s/UHDNOW（官方频道订阅说明）"],
["临境 liminal","https://t.me/s/StarsNavigation?before=298（运营方历史发电公告）"],
["youno公益","https://t.me/s/StarsNavigation?before=298（原公益档亦曾提供发电开号与白名单）"],

 ["kiti","https://feedbbs.com/nodeseek/159347"],
 ["edge emby","https://telemetr.io/en/channels/2894400566-edge_emby/posts"],


["saturday.xperience","https://t.me/s/StarsNavigation?before=298（历史付费订阅公告）"],

  ["观澜·guanlan","站长确认公费服"],
  ["观澜","站长确认公费服"],
  ["guanlan","站长确认公费服"],
["临境 liminal 302","https://telemetr.io/ch/channels/3341885448-luxrealm_channel/posts?cursor=IBQ%3D"],
["乐观","https://t.me/s/StarsNavigation?after=1321（群简介列有发卡入口；具体权益待核实）"],
["youno plus","https://octohz.com/p/1981"],

["享境 luxrealm","https://t.me/s/ibilibili/1649"],
["享境luxrealm ea","https://t.me/s/StarsNavigation?before=1387"],
["启源","https://t.me/s/StarsNavigation?before=1273（付费月卡）"],
["拼好服","https://t.me/pinhaofu（群简介有发电入口）"],
["youno air","https://tgregister.com/channel/embyxk（11月27日月卡）"],

["蘑菇pro","https://t.me/s/Emby_Navigation"],
["蘑菇uitra","https://t.me/s/Emby_Navigation"],
["蘑菇海外","https://t.me/s/Emby_Navigation"],
["起点站","https://t.me/s/tdck_emby（系列同时有独立公益和付费订阅）"],
["dpeak","https://t.me/s/PublicEmbyGuide/73（历史发电开号）"],
["臻影","e江湖历史档案：付费开号"],
["光影ultra","e江湖历史档案：付费白名单"],
["etflix-公益","e江湖历史档案：免费试用后可付费续期"],

  ["悲伤小鸡","站长确认公费服"],
  ["omega","站长确认公费服"],
  ["欧米茄","站长确认公费服"],
  ["alphatv","站长确认公费服"],
  ["alpha","站长确认公费服"],
  ["alpha-pro","站长确认公费服"],
  ["aipha-pro","站长确认公费服"],
  ["alphatv-pro","站长确认公费服"],
  ["alpha pro","站长确认公费服"],
  [
    "niubi",
    "档案中的88元注册码"
  ],
  [
    "宸澄",
    "档案中的20元发电注册"
  ],
  [
    "hohai 公益",
    "档案中的1元续期选项"
  ],
  [
    "步兵营地",
    "档案中的25元注册码"
  ],
  [
    "桃子peach",
    "https://t.me/s/embyxk/420"
  ],
  [
    "echoflix-回声",
    "档案中的88元开号"
  ],
  [
    "chilledmelon🍉",
    "档案中的52元开号"
  ],
  [
    "折纸",
    "https://t.me/s/CineTrail_Board?before=306"
  ],
  [
    "这只猫",
    "档案中的6元开号"
  ],
  [
    "百花剧院",
    "既有简介中的20元开号及70元白名单"
  ],
  [
    "紫罗兰",
    "https://t.me/s/gebaopicloud/3524"
  ],
  [
    "宸宇公益服",
    "https://t.me/s/embyxk"
  ],
  [
    "飞跃游骑兵🔞",
    "https://t.me/s/fyemby?before=302"
  ],
  [
    "【飞跃】彩虹",
    "https://t.me/s/fyemby?before=302"
  ],
  [
    "墨云阁",
    "https://t.me/s/ibilibili?before=1658"
  ],
  [
    "starharn-星瀚",
    "https://t.me/s/Emby_Navigation"
  ],
  [
    "青梅映画",
    "https://t.me/s/Emby_Navigation"
  ],
  [
    "terminus+",
    "https://t.me/embypub/396"
  ],
  [
    "云海🔞",
    "https://t.me/s/Emby_Navigation"
  ],
  [
    "cinetrail公费",
    "既有简介中的公费订阅"
  ],
  [
    "fiti pro cdn",
    "既有简介中的独立订阅方案"
  ],
  [
    "fiti pro 海外",
    "既有简介中的独立订阅方案"
  ],
  [
    "麦当劳公费",
    "档案明确为公费版本"
  ]
]);
 for(const item of result){
  const evidence=paidEvidence.get(key(item.name));
  if(evidence){item.nature='公费服';item.natureEvidence={basis:'有付费开号、续期或订阅选项（含半公益）',reference:evidence,reviewedAt:'2026-11-30'};}
 }
 // Owner-confirmed Ayt Plus community edition; keep the separately excluded bare-name entry.
 const communityOverrides=new Set(['ayt plus公益','aytplus公益','aytplus 公益服','ayt plus 公益服','ayt plus公益服']);
 for(const item of result){
  if([item.name,...(item.aliases||[])].some(name=>communityOverrides.has(key(name)))){
   item.nature='公益服';
   item.natureEvidence={basis:'站长确认公益服',reviewedAt:'2026-11-30'};
  }
 }
 // Reviewed public entry points: fill missing links only, never overwrite approved fields.
 const entryReviews=new Map([
["临境 liminal 302",{"links":{"channel":"https://t.me/LiminalChannel","group":"https://t.me/Liminal_Emby"},"source":"https://telemetr.io/ch/channels/3341885448-luxrealm_channel/posts?cursor=IBQ%3D"}],
["guaiembypro",{"links":{"group":"https://t.me/GUAIemby","channel":"https://t.me/guaitongzhi"},"source":"https://t.me/s/me888888888888/8175"}],
["guai",{"links":{"group":"https://t.me/GUAIemby","channel":"https://t.me/guaitongzhi"},"source":"https://t.me/s/me888888888888/8175"}],
["拾光",{"links":{"channel":"https://t.me/MissTimes"},"source":"https://chatcrawler.app/v/MissTimes"}],
["光影ultra",{"links":{"group":"https://t.me/suishipaolu1"},"source":"https://t.me/s/StarsNavigation?before=1374"}],
["飞跃游骑兵🔞",{"links":{"channel":"https://t.me/fyemby"},"source":"https://zh.search-t.me/channel/fyemby"}],
["youno plus",{"links":{"group":"https://t.me/YounosEmby"},"source":"https://octohz.com/p/1981"}],
["youno 公费(历史档)",{"links":{"group":"https://t.me/YounosEmby"},"source":"https://octohz.com/p/1981"}],

["特卡影城",{"links":{"group":"https://t.me/TeCar_Group","channel":"https://t.me/TeCar_notification","bot":"https://t.me/TeCar_bot"},"source":"https://t.me/TeCar_Group"}],
["拼好服",{"links":{"group":"https://t.me/pinhaofu","channel":"https://t.me/pinhaofureport","bot":"https://t.me/PinHaoFuBot"},"source":"https://t.me/pinhaofu"}],
["emos",{"links":{"group":"https://t.me/emospg","channel":"https://t.me/emospg_notify","bot":"https://t.me/emospg_bot","website":"https://emos.dpdns.org"},"source":"https://t.me/emospg"}],
["风月阁",{"links":{"channel":"https://t.me/fengyuege_emby"},"source":"https://t.me/fengyuege_emby"}],
["享境luxrealm ea",{"links":{"group":"https://t.me/Luxrealm_Group","channel":"https://t.me/Luxrealm_Channel"},"source":"https://t.me/s/StarsNavigation?before=1387"}],
["享境 luxrealm",{"links":{"group":"https://t.me/Luxrealm_Group","channel":"https://t.me/Luxrealm_Channel"},"source":"https://t.me/s/ibilibili/1649"}],
["临境 liminal",{"links":{"group":"https://t.me/Liminal_Emby","channel":"https://t.me/LiminalChannel"},"source":"https://t.me/s/StarsNavigation?before=1387"}],
["levilde luminia",{"links":{"channel":"https://t.me/levilde_luminia","group":"https://t.me/+LzAmejEBy-I4N2E1","bot":"https://t.me/Levilde_Luminia_Bot"},"source":"https://zh.search-t.me/channel/levilde_luminia ; https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["影桥",{"links":{"group":"https://t.me/yingqiaochat"},"source":"https://zh.search-t.me/channel/yingqiaochat"}],
["茉莉",{"links":{"group":"https://t.me/mlhemby"},"source":"https://tgregister.com/channel/mlhemby"}],
["乐观",{"links":{"group":"https://t.me/lgemby","channel":"https://t.me/leguaneb","bot":"https://t.me/lgembybot"},"source":"https://www.tgcng.com/page/leguaneb.html ; e江湖既有档案"}],
["lunaris",{"links":{"group":"https://t.me/Lunaris_T"},"source":"https://t.me/s/me888888888888?before=8916&q=%23Emby"}],
["小虾米emby服",{"links":{"group":"https://t.me/king_emby","bot":"https://t.me/Es1208_bot"},"source":"https://t.me/s/embyxk?before=544"}],
["etflix-公益",{"links":{"group":"https://t.me/etf_emby","bot":"https://t.me/etflix_emby_bot"},"source":"https://t.me/s/StarsNavigation?before=957"}],
["potdot",{"links":{"group":"https://t.me/potdot_eco_group","bot":"https://t.me/potdot_eco_bot"},"source":"https://t.me/s/StarsNavigation?before=1340"}],
["青柠🍋映画",{"links":{"group":"https://t.me/aiqingmei657"},"source":"https://t.me/s/StarsNavigation?before=896"}],
["nayovo",{"links":{"group":"https://t.me/nayovoy"},"source":"https://t.me/s/StarsNavigation?before=896"}],
["nox_emby",{"links":{"group":"https://t.me/noxemby"},"source":"https://t.me/s/StarsNavigation?before=1153"}],
["猫窝影音pro",{"links":{"group":"https://t.me/mwyypro"},"source":"https://t.me/s/StarsNavigation?before=933 ; e江湖既有档案"}],
["海豚emby",{"links":{"group":"https://t.me/barry_office"},"source":"https://t.me/s/StarsNavigation?before=1387"}],
["帝服",{"links":{"channel":"https://t.me/diacg_emby_channel"},"source":"https://t.me/s/StarsNavigation?before=957 ; e江湖既有档案"}],
["大v影院",{"links":{"channel":"https://t.me/dvfilmupdating","bot":"https://t.me/DVfilm_user_bot"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["lyrebird(琴鸟)",{"links":{"channel":"https://t.me/lyrebirdchannel","group":"https://t.me/lyrebirdchat","bot":"https://t.me/Lyrebird_bot"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["惊蛰_emby",{"links":{"channel":"https://t.me/jz_emby","group":"https://t.me/jingzhe_EMBY","bot":"https://t.me/JingzheProbot"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["见手青",{"links":{"channel":"https://t.me/jsq_channel","group":"https://t.me/jsq_group","bot":"https://t.me/jsq_gy_bot"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["【飞跃】彩虹",{"links":{"channel":"https://t.me/fyemby","group":"https://t.me/feiyueemby","bot":"https://t.me/FeiyueEmby_bot"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["月饼",{"links":{"channel":"https://t.me/Mooncake_notify","group":"https://t.me/Mooncake_Emby"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["micu",{"links":{"channel":"https://t.me/+_PcX8rALVA80NTU1","group":"https://t.me/+tW5vUYJROcE2ZTA1"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["youno公益",{"links":{"group":"https://t.me/YounosEmby","channel":"https://t.me/+jRxdcDjxgpViNDll"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["saturday.lite",{"links":{"group":"https://t.me/SaturDay_Lite"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["青梅映画",{"links":{"group":"https://t.me/qingmeiyinghuaemby"},"source":"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"}],
["哇哇叫",{"links":{"bot":"https://t.me/wawajiaofoam_bot"},"source":"https://t.me/s/StarsNavigation?before=957"}],
["stevenemby",{"links":{"group":"https://t.me/StevenEmby_chat"},"source":"https://t.me/s/StarsNavigation?before=896"}],
["假日飞行家",{"links":{"website":"https://open.jmsuper.com/"},"source":"https://t.me/s/me888888888888/7543"}],
["meat emby",{"links":{"group":"https://t.me/meat_emby_group"},"source":"https://view.tg/en/entities/180e3a39-1a56-817e-b58f-d302318c60bc ; e江湖既有档案"}],

["银河列车",{"links":{"channel":"https://t.me/GingaResshaBroadCast","group":"https://t.me/GingaRessha"},"source":"https://t.me/s/StarsNavigation?before=1202"}],
["悲伤小鸡",{"links":{"group":"https://t.me/beishangxiaoji666"},"source":"https://t.me/s/me888888888888?after=7630"}],
["稳健115",{"links":{"group":"https://t.me/wenjian115"},"source":"https://t.me/wenjian115/1507"}],
["unbound emby",{"links":{"group":"https://t.me/fromtheashe1307"},"source":"https://t.me/fromtheashe1307/21997"}],
["okemby",{"links":{"group":"https://t.me/OkEmbyChat","bot":"https://t.me/okemby_bot"},"source":"https://t.me/OkEmbyChat"}],
["micu",{"links":{"bot":"https://t.me/micu_user_bot"},"source":"https://t.me/s/Emby_Navigation"}],
["驭龍",{"links":{"group":"https://t.me/longccemby","bot":"https://t.me/unloadCC_bot"},"source":"https://t.me/longccemby/59624"}],
["麦当劳公益",{"links":{"group":"https://t.me/mdlemby","bot":"https://t.me/mdlemby_bot"},"source":"https://t.me/mdlemby/424105"}],
["monta hd",{"links":{"group":"https://t.me/MontaHD1","channel":"https://t.me/MontaHD2","bot":"https://t.me/MontaHD_bot","website":"https://montahd.com"},"source":"https://t.me/StarsNavigation/1396"}],
["宸澄",{"links":{"group":"https://t.me/ccembytv"},"source":"https://t.me/ccembytv/44833"}],
["起点站",{"links":{"channel":"https://t.me/tdck_emby","group":"https://t.me/tdckemby","website":"https://panel.aemby.de","bot":"https://t.me/tdckchatbot"},"source":"https://t.me/s/tdck_emby"}],
["kiku",{"links":{"channel":"https://t.me/KikuEmbyChannel","group":"https://t.me/KikuEmbyChat","bot":"https://t.me/kikuemby_bot"},"source":"https://t.me/s/KikuEmbyChannel"}],
["doubon",{"links":{"channel":"https://t.me/DoubonNews","group":"https://t.me/Doubon","bot":"https://t.me/DoubonBot"},"source":"https://t.me/Doubon"}],
["青梅映画",{"links":{"channel":"https://t.me/qingmeiyinghuaemby01","bot":"https://t.me/qingmeiemby_bot"},"source":"https://t.me/s/Emby_Navigation"}],
["芙服",{"links":{"group":"https://t.me/fufuemby","channel":"https://t.me/ukelv"},"source":"https://t.me/s/ibilibili/1605"}],
["飞了个喵",{"links":{"group":"https://t.me/gymeowfly"},"source":"https://t.me/s/ibilibili/1605"}],
["紫罗兰",{"links":{"group":"https://t.me/VioletEmby","bot":"https://t.me/Violetemby_bot"},"source":"https://t.me/s/PublicEmbyGuide/73"}],
["稳健",{"links":{"bot":"https://t.me/wenjian_emby_bot"},"source":"https://t.me/s/PublicEmbyGuide/73"}],
["terminus+",{"links":{"channel":"https://t.me/embypub"},"source":"https://t.me/embypub/396"}],

  [
    "omega",
    {
      "links": {
        "group": "https://t.me/AlphaTVOmegaGroup"
      },
      "source": "https://t.me/s/alphatvoverseachannel?before=137"
    }
  ],
  [
    "星烁",
    {
      "links": {
        "channel": "https://t.me/StarshoMedia",
        "group": "https://t.me/StarshoUser",
        "bot": "https://t.me/StarShoDashBot",
        "website": "https://wiki.nebula-media.org"
      },
      "source": "https://t.me/StarshoUser"
    }
  ],
  [
    "starharn-星瀚",
    {
      "links": {
        "channel": "https://t.me/Starharn",
        "group": "https://t.me/StarharnUser",
        "bot": "https://t.me/StarharnDashBot",
        "website": "https://wiki.nebula-media.org"
      },
      "source": "https://t.me/StarharnUser"
    }
  ],
  [
    "黑猫影视",
    {
      "links": {
        "channel": "https://t.me/blackcatfilm",
        "group": "https://t.me/blackcatfilmvip",
        "bot": "https://t.me/blackcatvideobot",
        "website": "https://b.blackcatfilm.cc"
      },
      "source": "https://t.me/blackcatfilm"
    }
  ],
  [
    "龟仙屋",
    {
      "links": {
        "channel": "https://t.me/gxwplay",
        "group": "https://t.me/+HQ98IOluuKA2ODJh",
        "bot": "https://t.me/gxwplay_bot"
      },
      "source": "https://t.me/+HQ98IOluuKA2ODJh"
    }
  ],
  [
    "charon",
    {
      "links": {
        "channel": "https://t.me/charontv",
        "group": "https://t.me/charontv_talk",
        "bot": "https://t.me/CharonTV_Bot",
        "website": "https://docs.charontv.com/"
      },
      "source": "https://t.me/CharonTV_Bot"
    }
  ],
  [
    "纸片人",
    {
      "links": {
        "channel": "https://t.me/embypluschannel",
        "bot": "https://t.me/embyplus_bot",
        "website": "https://www.notion.so/franklfouce/EmbyPlus-wiki-d52221682c0b4f03a0fcab79f260644f"
      },
      "source": "https://t.me/embypluschannel"
    }
  ],
  [
    "蘑菇pro",
    {
      "links": {
        "channel": "https://t.me/mooguudepindao",
        "group": "https://t.me/+R00Wbafz0vo5OGZl",
        "website": "https://pro.mooguu.net"
      },
      "source": "https://t.me/+R00Wbafz0vo5OGZl"
    }
  ],
  [
    "蘑菇uitra",
    {
      "links": {
        "channel": "https://t.me/mooguudepindao",
        "group": "https://t.me/+R00Wbafz0vo5OGZl",
        "website": "https://ultra.mooguu.net"
      },
      "source": "https://t.me/+R00Wbafz0vo5OGZl"
    }
  ],
  [
    "蘑菇海外",
    {
      "links": {
        "channel": "https://t.me/mooguudepindao",
        "group": "https://t.me/+R00Wbafz0vo5OGZl"
      },
      "source": "https://t.me/s/dianying4k/977"
    }
  ],
  [
    "ntrrr",
    {
      "links": {
        "channel": "https://t.me/ntRRR_News"
      },
      "source": "https://t.me/ntRRR_News"
    }
  ],
  [
    "非越",
    {
      "links": {
        "bot": "https://t.me/sfcju_Bot"
      },
      "source": "https://t.me/sfcju_Bot"
    }
  ],
  [
    "dpeak",
    {
      "links": {
        "bot": "https://t.me/emby_dpeak_bot"
      },
      "source": "https://t.me/emby_dpeak_bot"
    }
  ],
  [
    "zox",
    {
      "links": {
        "group": "https://t.me/acemby",
        "bot": "https://t.me/acemby_bot",
        "website": "https://wiki.zox.show"
      },
      "source": "https://t.me/acemby"
    }
  ],
  [
    "茶百道",
    {
      "links": {
        "channel": "https://t.me/ChaPandao",
        "group": "https://t.me/ChaPanda1"
      },
      "source": "https://t.me/s/StarsNavigation?before=1081"
    }
  ],
  [
    "hohai 公费",
    {
      "links": {
        "website": "https://tv.hohai.eu.org"
      },
      "source": "e江湖既有档案"
    }
  ],
  [
    "hohai 公益",
    {
      "links": {
        "website": "https://tv.hohai.eu.org"
      },
      "source": "e江湖既有档案"
    }
  ],
  [
    "stevenemby",
    {
      "links": {
        "channel": "https://t.me/StevenEmbynotifier"
      },
      "source": "e江湖既有档案的消息地址"
    }
  ],
  [
    "叶子硬盘服",
    {
      "links": {
        "bot": "https://t.me/yeziemby_bot"
      },
      "source": "e江湖既有档案"
    }
  ],
  [
    "月饼",
    {
      "links": {
        "bot": "https://t.me/Moonkkbot"
      },
      "source": "e江湖既有档案"
    }
  ],
  [
    "nebula星云",
    {
      "links": {
        "website": "https://wiki.nebula-media.org"
      },
      "source": "https://t.me/s/FreeEmbyGuide?before=335"
    }
  ]
]);

 for(const [name,links,source] of [["叶子硬盘服",{"channel":"https://t.me/yezi_emby","group":"https://t.me/yeziemby"},"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"],["非越",{"group":"https://t.me/sfcj_chat","channel":"https://t.me/sfcj_org"},"https://github.com/emby-keeper/emby-keeper/blob/main/README.md"]]){
  const id=key(name),previous=entryReviews.get(id);
  entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});
 }

 for(const [name,links,source] of [["CineBay｜避风港",{"channel":"https://t.me/CineBayEmby","group":"https://t.me/CineBayGroup","website":"https://www.cinebay.net"},"https://telemetr.io/en/channels/2169970190-chilledwatermelon/posts"],["CineTrail公费",{"channel":"https://t.me/CineTrail_Board","group":"https://t.me/CineTrail_Group","bot":"https://t.me/Cinetrail_vip_bot"},"https://t.me/%2BlljdwfrzLPQ1MmE9"],["灵车",{"group":"https://t.me/lingche_emby","bot":"https://t.me/lingche_emby_bot"},"https://t.me/s/StarsNavigation?before=803"],["结束バンドWeb",{"channel":"https://t.me/plus_emby","group":"https://t.me/plusemby"},"https://t.me/plus_emby"],["臻影",{"group":"https://t.me/Kinemby","channel":"https://t.me/Kingemby","bot":"https://t.me/Es666_bot"},"https://nicegram.app/hub/group/Kinemby"],["Msky影库-公费服",{"group":"https://t.me/gyfmsky","bot":"https://t.me/GYFMsky_bot","website":"https://emby.5msky.com/"},"https://tgindex.org/en/group/%E5%BD%B1%E8%A7%86%E8%B5%84%E6%BA%90/"],["we",{"channel":"https://t.me/didiWeEmby","bot":"https://t.me/EmbyYing_2_bot","website":"https://ying.wedg.top"},"https://tgindex.org/en/group/%E5%BD%B1%E8%A7%86%E8%B5%84%E6%BA%90/"],["Youno Pro",{"group":"https://t.me/YounosEmby"},"https://octohz.com/p/1981（仅系列入口）"],["Youno Air",{"group":"https://t.me/YounosEmby"},"https://octohz.com/p/1981（仅系列入口）"],["盒马生鲜",{"channel":"https://t.me/Freshippo3","bot":"https://t.me/Freshippo_bot"},"https://tgindex.org/en/group/%E5%BD%B1%E8%A7%86%E8%B5%84%E6%BA%90/"],["花初",{"group":"https://t.me/huachuemby"},"e江湖既有档案；https://telemetr.io/ar/channels/1857984936-embyxk（历史品牌活动，链接未直接读取）"],["AlphaTV",{"website":"https://store.alphatvapp.top"},"https://octohz.com/p/1981"],["AIpha-Pro",{"channel":"https://t.me/AlphaTVOverseaChannel","website":"https://store.alphatvapp.top"},"https://octohz.com/p/1981（系列入口）"],["Omega",{"bot":"https://t.me/AlphaTVOmegaBoss_bot"},"https://octohz.com/p/1981"],["Unbound Emby",{"channel":"https://t.me/Fromtheashe","bot":"https://t.me/totoro_emby_bot"},"https://tgindex.org/en/group/%E5%BD%B1%E8%A7%86%E8%B5%84%E6%BA%90/"]]){
  const id=key(name),previous=entryReviews.get(id);
  entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});
 }

 for(const [name,links,source] of [["Long emby",{"channel":"https://t.me/longemby_user","group":"https://t.me/longemby","bot":"https://t.me/long_tv_user_bot"},"https://telemetr.io/ch/channels/2517106475-longemby_user/posts"],["星影",{"channel":"https://t.me/XYing_Emby","bot":"https://t.me/Lanxuan666Bot"},"https://www.tgcng.com/tag_info.php?id=46205"],["乐蛙",{"group":"https://t.me/Lewa_movie"},"https://t.me/s/me888888888888/7423?q=%23Emby"],["泥嚎",{"group":"https://t.me/embyhello"},"https://t.me/s/StarsNavigation?before=731"],["瞬影VIP",{"channel":"https://t.me/syemby_tz","website":"https://wiki.lris625.top"},"https://www.tgcng.com/tag_info.php?id=46205（系列入口）"],["Unbound Emby",{"channel":"https://t.me/Fromtheashe","bot":"https://t.me/totoro_emby_bot"},"https://tgindex.org/en/group/%E5%BD%B1%E8%A7%86%E8%B5%84%E6%BA%90/"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}

 for(const [name,links,source] of [["KiTi",{"channel":"https://t.me/kitiembytz","group":"https://t.me/kitiemby"},"https://www.tgcng.com/tag_info.php?id=46205"],["NookReel｜星幕",{"channel":"https://t.me/NookReelUpdates","group":"https://t.me/NookReelLounge","bot":"https://t.me/NookReelRelayBot"},"https://zh.search-t.me/channel/nookreelupdates"],["Shrek Emby",{"group":"https://t.me/+nuInhLkAY8oxMzk5","bot":"https://t.me/shrekpublic_bot"},"https://t.me/s/me888888888888?after=5351"],["Edge Emby",{"channel":"https://t.me/edge_emby"},"https://telemetr.io/en/channels/2894400566-edge_emby/posts"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}

 for(const [name,links,source] of [["vemby",{"channel":"https://t.me/Vemby_ANNC","group":"https://t.me/VembyGroup","bot":"https://t.me/Vemby_Register_bot"},"https://telemetr.io/ar/channels/3641140435-vemby_annc/posts"],["Niubi",{"channel":"https://t.me/niubi22330","group":"https://t.me/niubi2233","bot":"https://t.me/niubi2233_bot"},"https://t.me/niubi2233"],["Tank",{"channel":"https://t.me/tank_emby","website":"https://tank-emby.notion.site"},"https://t.me/s/emby_navigation/11"],["SNTP Lite v5",{"group":"https://t.me/SNTP_Media_Lite_v3","website":"https://ncdn1.sntp.uk/pages/emby"},"https://t.me/s/StarsNavigation?before=1202"],["守候影院 Premium",{"bot":"https://t.me/sntp_emby_bot","website":"https://ncdn1.sntp.uk/pages/emby"},"https://t.me/s/emby_navigation/11（系列账号管理）"],["SNTP Standard",{"bot":"https://t.me/sntp_emby_bot","website":"https://ncdn1.sntp.uk/pages/emby"},"https://t.me/s/emby_navigation/11（系列账号管理）"],["MYGO",{"website":"https://itsmygo.tv"},"https://t.me/s/StarsNavigation?before=1222"],["假日飞行家",{"channel":"https://t.me/holivator","website":"https://open.jmsuper.com/"},"https://telemetr.io/en/channels/1322576129-holivator/posts?cursor=IDw%3D"],["飞行家公益服",{"channel":"https://t.me/holivator","website":"https://open.jmsuper.com/"},"https://t.me/s/me888888888888/7543（原JMS，系列入口）"],["UHD",{"channel":"https://t.me/UHDNOW","group":"https://t.me/uhd_chat","bot":"https://t.me/uhdnow_bot","website":"https://www.uhdnow.com"},"https://t.me/s/UHDNOW"],["取经阁🔞",{"group":"https://t.me/qujinge"},"https://t.me/s/StarsNavigation?before=1058"],["OkEmby",{"channel":"https://t.me/okembychannel"},"https://t.me/s/embyxk/420"],["Chef’s Secret Menu",{"website":"https://thxnk.cc","group":"https://t.me/Chefs_Secret_Menu"},"https://telemetr.io/en/channels/1857984936-embyxk/posts"],["MJJ",{"website":"https://wiki.mjjemby.org"},"https://t.me/s/FreeEmbyGuide/1"],["宸宇公益服",{"website":"https://wiki.dylan.xin"},"https://t.me/s/embyxk"],["临境 Liminal",{"bot":"https://t.me/liminalembybot"},"https://t.me/s/StarsNavigation?before=298"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["Charon",{"channel":"https://t.me/charontv","group":"https://t.me/charontv_talk","bot":"https://t.me/CharonTV_Bot","website":"https://docs.charontv.com/"},"https://t.me/s/charontv"],["惊蛰_EMBY",{"channel":"https://t.me/jz_emby","group":"https://t.me/jingzhe_EMBY","bot":"https://t.me/JingzheProbot"},"https://t.me/jingzhe_EMBY"],["惊蛰",{"channel":"https://t.me/jz_emby","group":"https://t.me/jingzhe_EMBY","bot":"https://t.me/JingzheProbot"},"https://t.me/jingzhe_EMBY"],["ntRRR",{"channel":"https://t.me/ntRRR_News","website":"https://wiki.ntrrr.top"},"https://t.me/s/ntRRR_News"],["Lyrebird（琴鸟）",{"bot":"https://t.me/Lyrebird_bot"},"https://t.me/s/freeembyguide?before=290（历史机器人；旧群组及频道未确认）"],["Zox",{"group":"https://t.me/acemby","bot":"https://t.me/acemby_bot","website":"https://wiki.zox.show"},"https://t.me/s/Emby_Navigation/37（历史公费档）"],["MICU",{"bot":"https://t.me/micu_user_bot","website":"https://shop.micu.me"},"https://t.me/s/Emby_Navigation/37"],["69基础服",{"channel":"https://t.me/vpn69yun"},"https://t.me/s/vpn69yun?before=137（官方历史权益说明）"],["69硬盘服",{"channel":"https://t.me/vpn69yun"},"https://t.me/s/vpn69yun?before=137（系列公告，档位独立核实）"],["桜落庭",{"group":"https://t.me/Sakurachiritei"},"https://t.me/s/StarsNavigation?before=861（历史原帖地址，当前群组预览未确认）"],["星幕·NOVA",{"channel":"https://t.me/xinmunova"},"https://t.me/xinmunova/25（原档案关联的历史频道）"],["Levilde Luminia",{"group":"https://t.me/LevildeLuminia"},"e江湖原档案： https://t.me/LevildeLuminia（历史关联入口，未独立确认）"],["Meat emby",{"group":"https://t.me/meat_emby_group"},"e江湖原档案： https://t.me/meat_emby_group（历史关联入口）"],["Ember",{"group":"https://t.me/ember_emby_chat"},"e江湖原档案： https://t.me/ember_emby_chat（历史关联入口）"],["垃圾影视1111",{"group":"https://t.me/+X_IEQoCQs9JjYjI1"},"e江湖原档案所列历史邀请入口，未独立确认"],["HOHAI 公费",{"website":"https://tv.hohai.eu.org"},"e江湖原档案所列系列网站"],["HOHAI 公益",{"website":"https://tv.hohai.eu.org"},"e江湖原档案所列系列网站"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["光影Ultra",{"group":"https://t.me/suishipaolu1"},"https://t.me/s/StarsNavigation?before=1361"],["Lumen",{"channel":"https://t.me/Lumen_MediaCN"},"https://t.me/s/ntRRR_News（团队公告关联）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["Cherry",{"group":"https://t.me/cherryemby","channel":"https://t.me/cherryemby_notice","bot":"https://t.me/cherryemby_Bot"},"https://nicegram.app/hub/group/cherryemby"],["KL EMBY",{"group":"https://t.me/KLembyhaha","channel":"https://t.me/KLembynt","bot":"https://t.me/KLemby_bot"},"https://nicegram.app/hub/group/KLembyhaha ; https://t.me/s/me888888888888?before=7996"],["Raisemby-众映",{"group":"https://t.me/Raisemby_115","bot":"https://t.me/Raisemby_115bot"},"https://t.me/s/me888888888888/7591 ; https://www.tgcng.com/page/Raisemby_115.html"],["AniSaga!!",{"website":"https://wiki.anisaga.tv/"},"https://wiki.anisaga.tv/guide/guideDocs/3-emby"],["Anisaga",{"website":"https://wiki.anisaga.tv/"},"https://wiki.anisaga.tv/guide/guideDocs/3-emby"],["ETFLIX",{"group":"https://t.me/ETFLIX_EMBY_GROUP","channel":"https://t.me/ETFLIX_EMBY_CHANNEL","bot":"https://t.me/etflix_emby_bot","website":"https://etflix.entertang.work/"},"https://t.me/ETFLIX_EMBY_GROUP（移动网盘公费档）"],["ETFLIX 公费服",{"group":"https://t.me/ETFLIX_EMBY_GROUP","channel":"https://t.me/ETFLIX_EMBY_CHANNEL","bot":"https://t.me/etflix_emby_bot","website":"https://etflix.entertang.work/"},"https://t.me/ETFLIX_EMBY_GROUP（移动网盘公费档）"],["Nanflix Plus",{"channel":"https://t.me/Nanflix","bot":"https://t.me/US_nan_bot"},"https://t.me/s/PublicEmbyGuide/32 ; https://github.com/emby-keeper/emby-keeper"],["Nanflix Plus天南",{"channel":"https://t.me/Nanflix","bot":"https://t.me/US_nan_bot"},"https://t.me/s/PublicEmbyGuide/32 ; https://github.com/emby-keeper/emby-keeper"],["二刺螈",{"channel":"https://t.me/nijigen_emby","website":"https://bgp.yt/"},"https://t.me/s/nijigen_emby/165"],["二次螈",{"channel":"https://t.me/nijigen_emby","website":"https://bgp.yt/"},"https://t.me/s/nijigen_emby/165"],["飞跃彩虹",{"channel":"https://t.me/fyemby","group":"https://t.me/feiyueemby"},"https://t.me/s/fyemby ; https://github.com/emby-keeper/emby-keeper（群为历史关联入口）"],["Magpie喜鹊",{"group":"https://t.me/MAGPIE4KBDHDR10DV","bot":"https://t.me/magpie_notify_bot"},"https://octohz.com/p/1981"],["Levilde Luminia",{"bot":"https://t.me/Levilde_Luminia_Bot"},"https://t.me/s/PublicEmbyGuide/32"],["Dpeak",{"website":"https://ycdl.bwihz.cn"},"https://t.me/s/freeembyguide/331（历史文档地址）"],["SaturDay.Lite+",{"channel":"https://t.me/saturday_lite_channel","group":"https://t.me/SaturDay_Lite"},"https://github.com/emby-keeper/emby-keeper（Lite系列入口，+档独立权益未确认）"],["见手青",{"channel":"https://t.me/jsq_channel","group":"https://t.me/jsq_group","bot":"https://t.me/jsq_gy_bot"},"https://github.com/emby-keeper/emby-keeper（历史关联入口；保留维护状态）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["Dpeak",{"channel":"https://t.me/DPeak_Public","group":"https://t.me/EMBY_DPeak","bot":"https://t.me/emby_dpeak_bot"},"https://t.me/s/freeembyguide/331"],["一之濑琴美的公益服电视台",{"group":"https://t.me/xjdjdjxjfjjfl"},"https://t.me/s/StarsNavigation?before=804（历史开注原帖关联群）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["SaturDay.Xperience",{"bot":"https://t.me/saturday_tg_bot"},"https://telemetr.io/es/channels/2579673373-jsoo888（系列咨询机器人，私密群未公开）"],["OWN EMBY",{"website":"https://ownemby.ckbc.ac.cn","group":"https://t.me/ownemby"},"https://t.me/s/me888888888888?after=9222&q=%23Emby（运营方供稿，入口未独立打开）"],["映月",{"bot":"https://t.me/YuetuuBot","group":"https://t.me/+v2ac5TDV9-VmNjc1"},"https://t.me/s/Petrichor_Embys_channel/58 ; https://t.me/s/yezi_quan?before=155（历史邀请链接）"],["ZOX公益服",{"channel":"https://t.me/zoxfree","bot":"https://t.me/zoxfree_bot","group":"https://t.me/acemby"},"https://zh.search-t.me/channel/zoxfree（公益档与公费档分开，群为系列共用）"],["流影社",{"channel":"https://t.me/liuyingshenotify"},"https://en.tgdio.com/channel/%40liuyingshenotify（公开索引，当前频道不可直接读取）"],["二刺螈",{"bot":"https://t.me/nijigen_help_bot"},"https://t.me/s/embyxk/410"],["二次螈",{"bot":"https://t.me/nijigen_help_bot"},"https://t.me/s/embyxk/410"],["W佬",{"group":"https://t.me/Wlao_Group"},"https://t.me/s/StarsNavigation?before=1273（活动关联群，当前不可直接读取）"],["GeeTV",{"channel":"https://t.me/lilililililiiillllli"},"https://chatcrawler.link/ru/c/t/movies/watch_online?lang=zh&p=1（非越系列公告，非独立公费群）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["Paul_电报服",{"bot":"https://t.me/paul_user_bot"},"https://t.me/s/FreeEmbyGuide/175；机器人公开简介直接确认，旧频道现显示为联系人，未填"],["404 Not Found 公益服",{"group":"https://t.me/notfoundfv"},"https://t.me/s/smlw22?before=229（2026年1月活动关联群，当前预览仅显示账号）"],["VVPro 公费服",{"group":"https://t.me/notfoundfv"},"https://t.me/s/smlw22?before=229（404系列共用入口，非独立公费群）"],["VVPro",{"group":"https://t.me/notfoundfv"},"https://t.me/s/smlw22?before=229（404系列共用入口）"],["茉莉花",{"group":"https://t.me/mlhemby"},"https://t.me/s/embyxk?before=766（影视月卡活动链接，与同名音乐服区分）"],["憨豆",{"website":"https://client.handoumedia.top/index.html","group":"https://t.me/handoumedia"},"https://t.me/s/embyxk?before=585（系列入口，普通和优化档分开）"],["GUAI",{"group":"https://t.me/GUAIemby","bot":"https://t.me/GUAIemby_bot","website":"https://shop.764374236.xyz"},"https://t.me/GUAIemby（群简介明确普通追新档）"],["Guaiembypro",{"group":"https://t.me/GUAIemby","bot":"https://t.me/GUAIembyPRObot","website":"https://shop.764374236.xyz"},"https://t.me/GUAIemby（群简介明确Pro独立机器人）"],["MB闷豹",{"group":"https://t.me/baoziquankaomenqunzu"},"e江湖既有档案；https://t.me/s/StarsNavigation?before=1287（历史开注原帖，当前群预览不可读）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["KFC",{"group":"https://t.me/embykfc","channel":"https://t.me/kfcemby","bot":"https://t.me/KFCRT_bot"},"https://zh.search-t.me/channel/embykfc ; https://zh.search-t.me/channel/kfcemby（2026-11-28索引互相指向；TG直开未确认）"],["清风云",{"channel":"https://t.me/Q1ngFengYun","group":"https://t.me/Q1ngFengYun_Chat","website":"https://www.qingfengyun.xyz/","bot":"https://t.me/Q1ngFengYun_Emby_Bot"},"https://t.me/Q1ngFengYun ; https://t.me/Q1ngFengYun_Chat ; https://t.me/s/PushGoodCloud/955（Bot为历史开号入口）"],["SaturDay.Next",{"bot":"https://t.me/saturday_tg_bot"},"https://telemetr.io/es/channels/2579673373-jsoo888（系列咨询机器人，Next独立Bot未确认）"],["片刻影视解说",{"website":"https://pieclip.okbap.com/"},"https://t.me/s/me888888888888?before=4541（历史介绍，网站未能直接打开；原群组已划除，不填）"],["星幕社区",{"group":"https://t.me/NookReelLounge","channel":"https://t.me/NookReelUpdates"},"https://zh.search-t.me/channel/nookreellounge ; https://zh.search-t.me/channel/nookreelupdates ; https://list.tg/channel/jsoo888（名称及115自备会员模式匹配；可能为NookReel同一服务，暂不合并独立档案）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["快乐小猫",{"channel":"https://t.me/mtdbtz","group":"https://t.me/+nKJwp7Gb94swYzJl","bot":"https://t.me/mtdbuser_bot","website":"https://jz.sadchicktv.fun"},"https://zh.search-t.me/channel/mtdbtz（2026-11-28频道简介索引；群邀请当前未独立验证）"],["Paolu",{"group":"https://t.me/paolu_tv","website":"https://faka.paoluma.de"},"https://view.tg/entities/293702d3-222b-8157-b7b4-5ebc44f81ff0 ; https://t.me/s/jianjiaoPD?before=7988（历史订阅站；TG直接预览未能打开）"],["略略略",{"channel":"https://t.me/F1xemby","bot":"https://t.me/F1xemby_bot","group":"https://t.me/+4wqZfmuHZU5iOTNl"},"https://t.me/s/embyxk（公开开注转引；群邀请当前未独立验证）"],["黑色星期五",{"group":"https://t.me/Black_Friday_emby"},"https://telemetr.io/ch/channels/3752482576-guyushijie666/posts ; https://t.me/Black_Friday_emby/296（2026-11-28公告转引，原群未能直接读取）"],["OWN EMBY",{"channel":"https://t.me/OwnEMBY_Info","bot":"https://t.me/ownmedialist_bot","group":"https://t.me/ownemby","website":"https://ownemby.ckbc.ac.cn"},"https://zh.search-t.me/channel/ownemby_info（2026-11-28官方频道简介索引）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["Echo-Pro",{"group":"https://t.me/echoflix_pro","channel":"https://t.me/echoflix_channel","website":"https://store.echoflix.de/products/EchoFLix-Pro"},"https://zh.search-t.me/channel/echoflix_channel（2026-06-08运营公告明示Pro群和注册网站；当前链接可用性未独立验证）"],["Echo-Super",{"channel":"https://t.me/echoflix_channel"},"https://zh.search-t.me/channel/echoflix_channel（系列公告）"],["EchoFlix-回声",{"channel":"https://t.me/echoflix_channel"},"https://zh.search-t.me/channel/echoflix_channel（系列公告）"],["Youno 公费（历史档）",{"channel":"https://t.me/younoyesorno","group":"https://t.me/+Vzr_Wqi8lMAyZjc1"},"https://t.me/s/younoyesorno?before=25 ; https://t.me/s/StarsNavigation?before=298（2025年历史入口，不代表当前档位仍独立运营）"],["Youno Plus",{"channel":"https://t.me/younoyesorno"},"https://t.me/s/younoyesorno?before=25（官方历史公告明确称Plus）"],["youno公益",{"channel":"https://t.me/younoyesorno"},"https://t.me/s/younoyesorno?before=25（系列公告）"],["Sntp.Lite",{"group":"https://t.me/SNTP_Media_Lite_v3","website":"https://ncdn1.sntp.uk/pages/emby"},"https://t.me/s/StarsNavigation?before=1202（已有明确别名SNTP Lite v5；V3已停运，原群沿用V5名称）"],["Msky影院",{"channel":"https://t.me/msky_gy","group":"https://t.me/gyfmsky","bot":"https://t.me/GYFMsky_bot"},"https://t.me/s/embyxk?before=509（群名Msky影院、公益档历史电影7646与该档7645相近；系列群亦包含CDN公费服务）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["大V影院",{"bot":"https://t.me/DVfilm_user_bot"},"https://t.me/DVfilm_user_bot（机器人公开页名称明确为大V影院user-bot）；https://t.me/s/PublicEmbyGuide/32（历史准入规则）"],["Nya Media Chat",{"website":"https://emby.bangumi.ca/","group":"https://t.me/nyamedia_chat","bot":"https://t.me/nyamedia_subscription_dev_bot"},"https://t.me/nyamedia_chat（2026-11-30群简介直接列出网站及机器人，网站当前未能独立打开）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["启源",{"channel":"https://t.me/qyysembY","group":"https://t.me/qyys773"},"https://t.me/s/Petrichor_Embys_channel/253"],["Echo-Super",{"website":"https://store.echoflix.de","group":"https://t.me/echoflix_super"},"https://t.me/s/Petrichor_Embys_channel/181"],["Crab",{"website":"https://shop.qtecrab.com","group":"https://t.me/crab_emby"},"https://t.me/s/Petrichor_Embys_channel/181"],["鸢尾 Iris",{"website":"https://shop.irisnb.com","group":"https://t.me/IrisEmby_Group"},"https://t.me/s/Petrichor_Embys_channel/181"],["Edge Emby",{"group":"https://t.me/edge_emby_chat","website":"https://www.staryuki.com/","channel":"https://t.me/edge_emby"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=IGQ%3D"],["Ayt Plus公益",{"group":"https://t.me/aytplusgy","bot":"https://t.me/aytplusgy_bot"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=IGQ%3D"],["青柠🍋映画",{"bot":"https://t.me/nimengshu267_bot"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=IGQ%3D"],["ETFLIX-公益",{"group":"https://t.me/etf_emby","bot":"https://t.me/etflix_emby_bot"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=ICg%3D"],["星烁",{"group":"https://t.me/StarshoUser"},"https://t.me/s/Petrichor_Embys_channel/58"],["花初",{"website":"https://wiki.huachu.xyz","bot":"https://t.me/huachuembybot","channel":"https://t.me/huachuemby1","group":"https://t.me/huachuemby"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=IDw%3D"],["瞬影Pro",{"bot":"https://t.me/syembyvip_bot","group":"https://t.me/syemby","channel":"https://t.me/syemby_tz"},"https://telemetr.io/en/channels/3747981987-playfragments/posts"],["Fiti Pro CDN",{"website":"https://emby.5msky.com/"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=IGQ%3D"],["Fiti Pro 海外",{"website":"https://emby.5msky.com/"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=IGQ%3D"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const [name,links,source] of [["Anime动漫城",{"bot":"https://t.me/AnimeDMC_bot"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=IFA%3D（动漫服历史开号机器人，名称缩写匹配；当前机器人未独立验证）"],["哇哇叫",{"group":"https://t.me/+xqt79AbyuNhmZTYx"},"https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=ICg%3D（历史群邀请）"],["茶百道",{"bot":"https://t.me/ChaPanda3_bot"},"https://t.me/Chapanda1/1547（历史开注公告）"]]){const id=key(name),previous=entryReviews.get(id);entryReviews.set(id,{links:{...(previous?.links||{}),...links},source:[previous?.source,source].filter(Boolean).join(' ; ')});}
 for(const item of result){
  const review=entryReviews.get(key(item.name));
  if(!review)continue;
  const filled=[];
  for(const [field,url] of Object.entries(review.links)){if(empty(item[field])){item[field]=url;filled.push(field)}}
  if(filled.length)item.entryReview={source:review.source,fields:filled,reviewedAt:'2026-11-30',note:'公开资料所列入口；部分历史地址未能独立确认当前可用性'};
 }
 // Dated reports of server activity, not an online playback test.
 const activityReviews=new Map([
["享境luxrealm ea",{"source":"https://t.me/s/StarsNavigation?before=1387","note":"11月双十一充值活动，截止11月15日"}],
["享境 luxrealm",{"source":"https://t.me/s/StarsNavigation?before=1387","note":"同系列11月双十一运营公告；具体版本未独立实测"}],
["海豚emby",{"source":"https://t.me/s/StarsNavigation?before=1387","note":"11月保号规则调整消息转引"}],
["茶百道",{"source":"https://t.me/s/StarsNavigation?before=1387","note":"11月9日至11日公开开注消息转引"}],

  ['bdl emby',{source:'https://t.me/StarsNavigation/1390',note:'11月15日至19日之间的公开开注转引；具体发帖日未独立确认'}],
  ['叶子硬盘服',{source:'https://t.me/s/StarsNavigation',note:'11月近期硬盘数据迁移公告转引'}]
 ]);
 for(const item of result){
  const review=activityReviews.get(key(item.name));
  if(review&&!['已停服','暂时停服','维护中'].includes(item.state)){
   item.state='正常运营';item.activityReview={...review,reviewedAt:'2026-11-30'};
  }
 }
 // Explicit shutdown announcement conflicts with newer third-party status; preserve uncertainty unless confirmed.
 for(const item of result){
  if(key(item.name)==='纸片人'&&!['已停服','暂时停服'].includes(item.state)){
   item.state='待核实';item.activityReview={source:'https://t.me/embypluschannel/135',reportedBy:'https://t.me/s/StarsNavigation?before=1152',note:'历史转引称计划于2026-09-26停服，与现有运营档案冲突；原公告无法直接读取，待核实',reviewedAt:'2026-11-30'};
  }
 }
 // Conflicting shutdown report: do not silently preserve an unverified active status.
 for(const item of result){
  if(key(item.name)==='流光画廊'&&!['已停服','暂时停服'].includes(item.state)){
   item.state='待核实';item.activityReview={source:'https://t.me/s/StarsNavigation?before=1318',note:'公开转引称启动停运退款流程；原公告未直接读取，最终停止时间待核实',reviewedAt:'2026-11-30'};
  }
 }
 // Current dated public notices; distinguish active community from a verified playback test.
 for(const item of result){
  const id=key(item.name);
  if(id==='黑猫影视'&&!['已停服','暂时停服','维护中'].includes(item.state)){
   item.state='正常运营';item.activityReview={source:'https://t.me/s/blackcatfilm',lastMessageAt:'2026-11-21',reviewedAt:'2026-11-30',note:'官方频道发布近期入库日历'};
  }
  if(id===key('Chef’s Secret Menu')&&!['已停服','暂时停服'].includes(item.state)){
   item.state='正常运营';item.activityReview={source:'https://telemetr.io/en/channels/1857984936-embyxk/posts',officialReference:'https://t.me/Chefs_Secret_Menu/134058',lastMessageAt:'2026-11-03',reviewedAt:'2026-11-30',note:'11月3日转引官方重新开放注册公告，非播放实测'};
  }
  if(id==='misty'&&!['已停服','暂时停服'].includes(item.state)){
   item.state='待核实';item.activityReview={source:'https://t.me/s/FreeEmbyChannel',note:'官方称停止原账号机器人并计划迁移至UHD公益套餐，不能据频道仍活跃判定原服正常',reviewedAt:'2026-11-30'};
  }
 }
 // Supplemental advertised movie minimum is independent of existing statistics; never replace even a zero count.
 for(const item of result){
  if(key(item.name)==='黑猫影视'){
   const view=libraryView(item);
   if(['movies','moviesWithVersions','reportedMovies'].every(field=>empty(view[field]))){
    item.movieSupplement={minimum:35000,source:'https://t.me/s/blackcatfilm',sourceName:'官方频道简介',reviewedAt:'2026-11-30',note:'原文3.5万+ 4K/1080P电影，统计日期及多版本口径未注明；非精确数量'};
   }else delete item.movieSupplement;
  }
 }
 // Official migration notice; retain separate free and paid editions.
 for(const item of result){const id=key(item.name);if(id==='lumen'){item.nature='公费服';item.natureReview={source:'https://t.me/s/ntRRR_News',reviewedAt:'2026-11-30',note:'团队公告明确区分 Lumen 付费档及 ntRRR 公益档'};}if(id==='ntrrr'&&!['已停服','暂时停服','维护中'].includes(item.state)){item.activityReview={source:'https://t.me/s/ntRRR_News',reviewedAt:'2026-11-30',note:'团队公告计划迁移至 Lumen 平台，保留公益运营与独立标识；未实测迁移进度'};}if(id==='光影ultra'&&!['已停服','暂时停服','维护中'].includes(item.state)){item.state='正常运营';item.activityReview={source:'https://t.me/s/StarsNavigation?before=1361',reviewedAt:'2026-11-30',note:'11月初开注转引，非播放实测'};}}
 // Source-backed edition-specific classification and migration notes.
 for(const item of result){const id=key(item.name);
 if(['cherry','raisemby-众映','etflix','etflix 公费服','nanflix plus','nanflix plus天南'].includes(id)){item.nature='公费服';item.natureReview={reviewedAt:'2026-11-30',source:({'cherry':'https://nicegram.app/hub/group/cherryemby','raisemby-众映':'https://www.nodeseek.com/post-558108-1','etflix':'https://t.me/ETFLIX_EMBY_GROUP','etflix 公费服':'https://t.me/ETFLIX_EMBY_GROUP','nanflix plus':'https://t.me/s/PublicEmbyGuide/32','nanflix plus天南':'https://t.me/s/PublicEmbyGuide/32'})[id],note:'公开资料列有付费准入或订阅，沿用Wiki公费分类标准'};}
 if(id==='益禾堂'&&empty(item.nature))item.nature='公益服';
 if(id==='飞跃彩虹'&&!['已停服','暂时停服','维护中'].includes(item.state)){item.state='待核实';item.activityReview={source:'https://t.me/s/fyemby',reviewedAt:'2026-11-30',note:'官方公告计划7月1日结束旧Emby架构并转向FYMS；原Emby档状态未独立验证'};}
 if(['二刺螈','二次螈'].includes(id)&&!['已停服','暂时停服','维护中'].includes(item.state)){item.state='正常运营';item.activityReview={source:'https://linux.do/t/topic/3266355',reviewedAt:'2026-11-30',note:'近期社区报告仍可注册；非播放实测'};}
 }
 // Public paid-access evidence, edition-specific; retain existing library counts.
 for(const item of result){const id=key(item.name);const paid={'own emby':'https://t.me/s/me888888888888?after=9222&q=%23Emby','映月':'https://t.me/s/Petrichor_Embys_channel/58','geetv':'https://telemetr.io/ch/channels/3752482576-guyushijie666/posts','saturday.xperience':'https://t.me/s/Petrichor_Embys_channel/181','sdx':'https://t.me/s/Petrichor_Embys_channel/181'};if(Object.hasOwn(paid,id)){item.nature='公费服';item.natureReview={source:paid[id],reviewedAt:'2026-11-30',note:'公开资料明确列有订阅或付费准入，独立档位统计保持不变'};}if(['saturday.xperience','sdx'].includes(id)){item.state='正常运营';item.activityReview={reviewedAt:'2026-11-30',note:'管理员提供当前客户端连接状态及媒体库统计截图；截图未显示日期，以收到日期记录'};}if(id==='peekpeek'&&empty(item.nature)){item.nature='公益服';item.natureReview={source:'https://feedbbs.com/nodeseek/210663',reviewedAt:'2026-11-30',note:'近期公益服推荐讨论，非官方权益说明'};}}
 // Historical public paid-access evidence, without changing owner library statistics.
 for(const item of result){const id=key(item.name);const evidence={'vvpro':'https://t.me/s/smlw22?before=229','vvpro 公费服':'https://t.me/s/smlw22?before=229','guai':'https://t.me/s/StarsNavigation?before=1287','guaiembypro':'https://t.me/s/StarsNavigation?before=1287'};if(Object.hasOwn(evidence,id)){item.nature='公费服';item.natureReview={source:evidence[id],reviewedAt:'2026-11-30',note:'公开活动明确提供订阅档位；非实时价格核验'};}if(id==='paul_电报服'&&empty(item.nature))item.nature='公益服';}
 // Public evidence from channel indexes and original community notices; do not infer live playback.
 for(const item of result){const id=key(item.name);const reviews={'kfc':{nature:'公费服',source:'https://zh.search-t.me/channel/embykfc',note:'2026-11-28群简介明确列有付费准入和续期，也可积分兑换'},'清风云':{nature:'公费服',source:'https://t.me/s/haitun_channel/1636',note:'机场付费套餐附带Emby权益，不等同独立影视订阅'},'星幕社区':{nature:'公益服',source:'https://list.tg/channel/jsoo888',note:'历史公告明确免费申请、自备115会员；可能与NookReel同一服务，未合并'},'片刻影视解说':{nature:'公益服',source:'https://t.me/s/me888888888888?before=4541',note:'历史介绍明确公益，官网当前未确认'},'jellyfish水母':{nature:'公费服',source:'https://t.me/s/Lifetime_is_Best?before=109',note:'公开历史推荐明确有付费准入；不与水母乐园VIP或机场合作档合并'}};if(Object.hasOwn(reviews,id)){const {nature,source,note}=reviews[id];if(empty(item.nature)||id==='kfc'){item.nature=nature;item.natureReview={source,note,reviewedAt:'2026-11-30'};}}}
 // Source-backed review of current and historical evidence; preserve all library snapshots.
 for(const item of result){const id=key(item.name);
 if(id==='paolu'){item.nature='公费服';item.natureReview={source:'https://t.me/s/jianjiaoPD?before=7988',reviewedAt:'2026-11-30',note:'历史宣传明确为月付硬盘服；现时价格未核实'};}
 if(id==='略略略'){item.nature='公益服';item.natureReview={source:'https://t.me/s/embyxk',reviewedAt:'2026-11-30',note:'公开转引明确为公益服，曾限额开注及无需保号'};if(empty(item.state)||item.state==='待核实'){item.state='正常运营';item.activityReview={source:'https://t.me/s/embyxk',reviewedAt:'2026-11-30',note:'近期公开开注转引；非登录播放实测'};}}
 if(id==='黑色星期五'&&!['已停服','暂时停服','维护中'].includes(item.state)){item.state='待核实';item.activityReview={source:'https://telemetr.io/ch/channels/3752482576-guyushijie666/posts',officialReference:'https://t.me/Black_Friday_emby/296',lastMessageAt:'2026-11-28',reviewedAt:'2026-11-30',note:'11月28日转引称新档仍在筹备、尚未开注，与第三方正常运营记录存在冲突；未确认后续开放'};}
 }
 // Match explicitly identified editions and keep historical status separate from verified live access.
 for(const item of result){const id=key(item.name);const reviews={'echo-pro':{nature:'公费服',source:'https://telemetr.io/ch/channels/2475330293-echoflix_channel/posts',note:'系列官方双节活动明确列出PRO月卡及白名单权益'},'youno 公费（历史档）':{nature:'公费服',source:'https://t.me/s/younoyesorno?before=25',note:'2025年官方历史公告明确公费档，保留独立历史统计'},'sntp.lite':{nature:'公益服',source:'https://t.me/s/StarsNavigation?before=1202',note:'现档已有SNTP Lite v5别名，历史V3停服与V5测试不混同'},'msky影院':{nature:'公益服',source:'https://t.me/s/embyxk?before=509',note:'历史公告明确公益档，统计与该档相近；系列群包含公费服务，不据此混用权益'}};if(Object.hasOwn(reviews,id)){const {nature,source,note}=reviews[id];if(empty(item.nature)||id==='echo-pro'){item.nature=nature;item.natureReview={source,note,reviewedAt:'2026-11-30'};}}}
 // Public historical free-service references; do not infer live playback from a reachable bot.
 for(const item of result){const id=key(item.name);const evidence={'大v影院':'https://t.me/s/PublicEmbyGuide/32','nya media chat':'https://meow.tg/messages/4c3ab282-d6ef-4e1b-9444-ae366edb5e68'};if(Object.hasOwn(evidence,id)&&empty(item.nature)){item.nature='公益服';item.natureReview={source:evidence[id],reviewedAt:'2026-11-30',note:'历史公开资料明确公益；当前收费规则未独立验证'};}}
 // Historical subscription and free-account evidence, only fill blank categories.
 for(const item of result){const id=key(item.name);const paid=['启源','echo-super','crab','鸢尾 iris','fiti pro cdn','fiti pro 海外'];const free=['edge emby','ayt plus公益','青柠🍋映画'];if(empty(item.nature)&&(paid.includes(id)||free.includes(id))){item.nature=paid.includes(id)?'公费服':'公益服';item.natureReview={source:paid.slice(0,4).includes(id)?'https://t.me/s/Petrichor_Embys_channel/181':'https://telemetr.io/en/channels/3747981987-playfragments/posts?cursor=IGQ%3D',reviewedAt:'2026-11-30',note:'历史公开档案明确标注运营性质；不代表现时价格或在线状态'};}}
 // Distinguish the official application bot from the management relay bot; no statistics changes.
 for(const item of result){const id=key(item.name);if(['nookreel|星幕','星幕社区'].includes(id)){if(empty(item.bot)||item.bot==='https://t.me/NookReelRelayBot'){item.bot='https://t.me/NookReelPassBot';item.entryReview={source:'https://zh.search-t.me/channel/nookreelupdates',fields:['bot'],reviewedAt:'2026-11-30',note:'官方2026-06-24公告明确区分申请机器人与管理联系机器人'};}if(empty(item.nature))item.nature='公益服';}}
 // Explicit editorial status corrections, without changing the source submission.
 const ownerStateOverrides=new Map([['【飞跃】吹大牛','正常运营'],['吹大牛','正常运营'],['龟仙屋','正常运营'],['茶百道','正常运营'],['茶包影视','已停服'],['小姨子','已停服'],['沪上阿姨','已停服'],['野草地','已停服']]);
 for(const item of result){
  const state=[item.name,...(item.aliases||[])].map(name=>ownerStateOverrides.get(key(name))).find(Boolean);
  if(state)item.state=state;
 }
 for(const item of result){if([item.name,...(item.aliases||[])].some(name=>['omega','欧米茄','saturday.xperience','sdx'].includes(key(name))))item.wikiHonorTags=[...new Set([...(item.wikiHonorTags||[]),'三幻神'])];}
 return result;
}
export async function fetchWikiSupplement(){
 const paths=['./assets/data/emby-atlas.json?v=20261130.chef14','./assets/data/emby-telegram.json?v=20261130.activity18','./assets/data/emby-statistics.json?v=20261130.sdx33'];
 const results=await Promise.allSettled(paths.map(async path=>{
  const response=await fetch(new URL(path,import.meta.url),{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('补充资料暂时无法加载');
  const data=await response.json();
  if(!Array.isArray(data.items))throw Error('补充资料格式错误');
  return data.items;
 }));
 const available=results.filter(x=>x.status==='fulfilled');
 if(!available.length)throw Error('补充资料暂时无法加载');
 return {items:available.reduce((items,x)=>mergeWikiCatalog(items,x.value),[]),partial:available.length!==paths.length};
}
