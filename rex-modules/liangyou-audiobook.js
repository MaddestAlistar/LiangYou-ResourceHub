/* 良友有声书 V1.5.3 — 独立实现，未使用或解密第三方 Rex 模块。
 * 音源：LibriVox 公共领域录音、Apple Podcasts 索引及发布者公开 RSS。
 * 不提供付费内容解锁。请遵守音源条款及所在地版权规定。
 * Rex 模块文档：https://modules.rexnow.app/guide/
 */
var WidgetMetadata = {
  id: "com.liangyou.audiobook", title: "良友有声书", version: "1.5.3",
  requiredVersion: "0.0.7", contentType: "audiobook", continuousPlay: true,
  author: "良友科技", icon: "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-ResourceHub/main/rex-modules/liangyou-audiobook-v12.png", iconUrl: "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-ResourceHub/main/rex-modules/liangyou-audiobook-v12.png", site: "https://maddestalistar.github.io/LiangYou-ResourceHub/", description: "中文长篇、玄幻修仙、都市小说、故事评书与世界经典；分类去重与多源封面。V1.5.3（31个栏目，多音源与自动目录）",
  detailCacheDuration: 900,
  modules: [
    {id:"selected",title:"良友听书精选",functionName:"loadSelected",cacheDuration:86400,params:[]},
    {"id":"longfiction","title":"良友中文长篇","functionName":"loadLongFictionV153","cacheDuration":1800,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"cultivation","title":"良友玄幻修仙","functionName":"loadCultivationV153","cacheDuration":1800,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"urban","title":"良友都市小说","functionName":"loadUrbanV153","cacheDuration":1800,"params":[{"name":"page","title":"页码","type":"page"}]},
    {id:"novels",title:"良友经典小说",functionName:"loadNovelsV151",cacheDuration:900,params:[]},
    {id:"culture",title:"良友国学历史",functionName:"loadCultureV151",cacheDuration:900,params:[]},
    {id:"literature",title:"良友文学诗词",functionName:"loadLiteratureV151",cacheDuration:900,params:[]},
    {id:"children",title:"良友儿童故事",functionName:"loadChildren",cacheDuration:3600,params:[]},
    {id:"story",title:"良友故事与评书",functionName:"loadStoryV153",cacheDuration:1800,params:[{name:"page",title:"页码",type:"page"}]},
    {id:"history",title:"良友历史人文",functionName:"loadHistory",cacheDuration:3600,params:[]},
    {id:"podcasts",title:"良友公开播客",functionName:"loadPodcasts",cacheDuration:3600,params:[{name:"topic",title:"良友节目分类",type:"enumeration",enumOptions:[{title:"有声书",value:"有声书"},{title:"故事",value:"故事"},{title:"历史",value:"历史"},{title:"科普",value:"科普"},{title:"睡前故事",value:"睡前故事"},{title:"文学",value:"文学"}]}]},
    {id:"world",title:"良友世界名著",functionName:"loadWorldV153",cacheDuration:900,params:[{name:"page",title:"页码",type:"page"}]},
    {"id":"chinese","title":"良友中文听书库","functionName":"loadChineseArchive","cacheDuration":21600,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"archive","title":"良友公共音频馆","functionName":"loadArchiveLibrary","cacheDuration":21600,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"detective","title":"良友悬疑推理","functionName":"loadDetective","cacheDuration":3600,"params":[]},
    {"id":"martial","title":"良友武侠江湖","functionName":"loadMartial","cacheDuration":3600,"params":[]},
    {"id":"drama","title":"良友广播剧场","functionName":"loadDrama","cacheDuration":3600,"params":[]},
    {"id":"bedtime","title":"良友睡前故事","functionName":"loadBedtime","cacheDuration":3600,"params":[]},
    {"id":"science","title":"良友科普百科","functionName":"loadScience","cacheDuration":3600,"params":[]},
    {"id":"business","title":"良友商业与成长","functionName":"loadBusiness","cacheDuration":3600,"params":[]},
    {"id":"english","title":"良友英语原声","functionName":"loadEnglish","cacheDuration":21600,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"newbooks","title":"良友新书上架","functionName":"loadNewBooksV151","cacheDuration":900,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"classics4","title":"良友四大名著","functionName":"loadFourClassics","cacheDuration":21600,"params":[]},
    {"id":"myths","title":"良友神话传说","functionName":"loadMyths","cacheDuration":21600,"params":[]},
    {"id":"shortfiction","title":"良友短篇故事","functionName":"loadShortFiction","cacheDuration":21600,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"scifi","title":"良友科幻奇想","functionName":"loadSciFi","cacheDuration":21600,"params":[]},
    {"id":"biography","title":"良友人物传记","functionName":"loadBiography","cacheDuration":21600,"params":[]},
    {"id":"cantonese","title":"良友粤语听书","functionName":"loadCantonese","cacheDuration":21600,"params":[]},
    {"id":"kidsenglish","title":"良友英文童话","functionName":"loadKidsEnglish","cacheDuration":21600,"params":[]},
    {"id":"comedy","title":"良友相声曲艺","functionName":"loadComedy","cacheDuration":21600,"params":[]},
    {"id":"booktalk","title":"良友名著解读","functionName":"loadBookTalk","cacheDuration":21600,"params":[]}
  ],
  search:{id:"search",title:"良友全站搜索",functionName:"search",params:[]}
};
var LY_BOOKS = [
 [1952,"聊斋志异","蒲松龄","novel","聊齋志異 Liaozhai Zhiyi"],
 [6026,"朝花夕拾","鲁迅","literature","魯迅 Chao Hua Si She"],
 [6940,"孙子兵法","孙武","culture","孫子兵法 孫武 Art of War"],
 [15726,"狄公案","佚名","novel","狄公案 Judge Dee"],
 [1800,"老残游记","刘鹗","novel","老殘遊記 劉鶚 Lao Can You Ji"],
 [6123,"呐喊","鲁迅","literature","吶喊 魯迅 Call to Arms"],
 [9414,"阿Q正传","鲁迅","novel","阿Q正傳 魯迅 Ah Q"],
 [871,"论语","孔子","culture","論語 Lun Yu Analects"],
 [441,"唐诗三百首·卷一","孙洙 编","literature","唐詩三百首 Tang Poems"],
 [584,"唐诗三百首·卷二","孙洙 编","literature","唐詩三百首 Tang Poems"],
 [2070,"弟子规","李毓秀","culture","弟子規 Di Zi Gui"],
 [2291,"三字经·百家姓·千字文","传统国学","culture","三字經 百家姓 千字文 Three Classic Chinese Texts"],
 [15343,"牛郎织女传","朱名世","novel","牛郎織女傳 Cowherd Weaver Girl"]
];
var LY_API = "https://librivox.org/api/feed/audiobooks/";
function lyArray(x){return Array.isArray(x)?x:[];}
function lyStr(x){return x==null?"":String(x);}
function lyUrl(x){x=lyStr(x).trim();return /^https?:\/\/[^\s<>"']+$/i.test(x)?x:"";}
function lyText(x){return lyStr(x).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]*>/g," ").replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,function(m,v){var t=v.toLowerCase();if(t[0]==="#"){var n=t[1]==="x"?parseInt(t.slice(2),16):parseInt(t.slice(1),10);return n>0&&n<=1114111?String.fromCodePoint(n):"";}return {amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "}[t]||m;}).replace(/\s+/g," ").trim();}
function lyAttr(x){return lyStr(x).replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&apos;/gi,"'").replace(/&#(\d+);/g,function(m,n){n=Number(n);return n>0&&n<=1114111?String.fromCodePoint(n):m;});}
function lyDuration(x){var s=lyStr(x).trim();if(!s)return 0;var p=s.split(":");if(!p.every(function(v){return /^\d+(\.\d+)?$/.test(v);}))return 0;return Math.round(p.reduce(function(a,b){return a*60+Number(b);},0));}
function lyHash(s){var h=2166136261;s=lyStr(s);for(var i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),16777619);}return (h>>>0).toString(36);}
function lyPage(p){return Math.max(1,Math.min(500,parseInt(p&&p.page,10)||1));}
function lyUnique(a){var seen={};return a.filter(function(x){if(seen[x.id])return false;seen[x.id]=true;return true;});}
function lyKnown(id){return LY_BOOKS.find(function(b){return String(b[0])===String(id);});}
async function lyGetUncached(url,params){var r=await Widget.http.get(url,{params:params||{},headers:{Accept:"application/json"},timeout:12});var d=r.data;if(typeof d==="string")d=JSON.parse(d);return d||{};}
async function lyLib(params){try{var r=await lyGet(LY_API,Object.assign({format:"json",coverart:"1"},params));return lyArray(r.books);}catch(e){if(/HTTP 404/.test(lyStr(e.message)))return [];throw e;}}
function lyBookBase(b){var k=lyKnown(b.id);var a=lyArray(b.authors).map(function(x){return [x.first_name,x.last_name].filter(Boolean).join(" ");}).join("、");var item={id:"ly:lv:"+b.id,type:"url",mediaType:"album",link:"ly:lv:"+b.id,title:k?k[1]:lyText(b.title),subtitle:[k?k[2]:a,b.num_sections?b.num_sections+"章":"",b.language].filter(Boolean).join(" · "),coverRatio:1,description:lyText(b.description)};var cover=lyUrl(b.coverart_jpg)||lyUrl(b.coverart_thumbnail);if(cover){item.posterPath=cover;item.coverUrl=cover;}return item;}
function lyLocal(k){return lyBook({id:k[0],title:k[1],language:"中文"});}
async function lyCurated(rows){return Promise.all(rows.map(async function(k){try{var c=Widget.storage.get("coverbook:v141:"+k[0]);if(c&&c.at&&Date.now()-c.at<86400000&&c.item)return c.item;}catch(e){}try{var a=await lyLib({id:String(k[0])});if(a.length){var item=lyBook(a[0]);try{Widget.storage.set("coverbook:v141:"+k[0],{at:Date.now(),item:item});}catch(e){}return item;}}catch(e){console.warn("LibriVox 封面暂不可用",k[0]);}return lyLocal(k);}));}
async function loadSelected(){return lyCurated([LY_BOOKS[0],LY_BOOKS[1],LY_BOOKS[2],LY_BOOKS[3],LY_BOOKS[7],LY_BOOKS[8]]);}
async function lyOldNovels(){return lyCurated(LY_BOOKS.filter(function(b){return b[3]==="novel";}));}
async function loadCulture(){return lyCurated(LY_BOOKS.filter(function(b){return b[3]==="culture";}));}
async function loadLiterature(){return lyCurated(LY_BOOKS.filter(function(b){return b[3]==="literature";}));}
async function lyOldWorld(p){var books=await lyLib({limit:"24",offset:String((lyPage(p)-1)*24),sort_order:"desc"});return books.filter(function(b){return b.id&&b.title;}).map(lyBook);}
function lyPodcast(p){var id=lyStr(p.collectionId||p.trackId);var cover=lyUrl(p.artworkUrl600)||lyUrl(p.artworkUrl100);var item={id:"ly:pod:"+id,type:"url",mediaType:"album",link:"ly:pod:"+id,title:lyText(p.collectionName||p.trackName),subtitle:[p.artistName,p.primaryGenreName].filter(Boolean).join(" · "),coverRatio:1};if(cover){item.posterPath=cover;item.coverUrl=cover;}return item;}
async function lyOriginalPodSearch(q){var data=await lyGet("https://itunes.apple.com/search",{term:q,media:"podcast",entity:"podcast",country:"TW",limit:"40",explicit:"No"});return lyUnique(lyArray(data.results).filter(function(p){return /^\d+$/.test(lyStr(p.collectionId||p.trackId))&&lyUrl(p.feedUrl)&&p.collectionExplicitness!=="explicit"&&p.trackExplicitness!=="explicit"&&(p.collectionName||p.trackName);}).map(lyPodcast));}
async function loadChildren(){return lyPodSearch("兒童故事");}
async function lyOldStory(){return lyPodSearch("評書 故事");}
async function loadHistory(){return lyPodSearch("歷史");}
async function loadPodcasts(p){return lyPodSearch(lyStr(p&&p.topic)||"有聲書");}
async function lyOriginalSearch(p){var q=lyStr(p&&p.keyword).trim();if(!q)return [];var n=q.toLowerCase();var local=LY_BOOKS.filter(function(k){return (k[1]+" "+k[2]+" "+k[4]).toLowerCase().indexOf(n)>=0;});var results=await Promise.allSettled([lyCurated(local),lyLib({title:q,limit:"30"}),lyPodSearch(q)]);var data=[];if(results[0].status==="fulfilled")data=data.concat(results[0].value);if(results[1].status==="fulfilled")data=data.concat(results[1].value.filter(function(b){return b.id&&b.title;}).map(lyBook));if(results[2].status==="fulfilled")data=data.concat(results[2].value);if(!data.length&&results[1].status==="rejected"&&results[2].status==="rejected")throw new Error("公开音源暂时无法连接，请稍后重试");return lyUnique(data);}
function lyTag(xml,tag){var name=tag.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");var m=new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)<\\/"+name+"\\s*>","i").exec(xml);return m?m[1]:"";}
function lyAttribute(tag,name){var m=new RegExp("(?:^|\\s)"+name+"\\s*=\\s*([\"'])([\\s\\S]*?)\\1","i").exec(tag);return m?lyAttr(m[2]):"";}
function lyTrack(id,title,url,duration,index,cover){var t={id:id,type:"url",mediaType:"song",title:title||"第 "+index+" 章",episode:index,videoUrl:url,playerType:"system"};if(duration>0)t.duration=duration;if(cover){t.posterPath=cover;t.coverUrl=cover;}return t;}
function lyRSSBefore152(xml,id,cover){var nodes=lyStr(xml).match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item\s*>/gi)||[];var tracks=[];nodes.forEach(function(node){var tags=node.match(/<enclosure\b[^>]*>/gi)||[];var url="";for(var i=0;i<tags.length;i++){var u=lyUrl(lyAttribute(tags[i],"url")),typ=lyAttribute(tags[i],"type");if(u&&(/^audio\//i.test(typ)||(!typ&&/\.(mp3|m4a|aac|ogg|wav|flac)(?:[?#]|$)/i.test(u))||(/^application\/octet-stream$/i.test(typ)&&/\.(mp3|m4a|aac|ogg|wav|flac)(?:[?#]|$)/i.test(u)))){url=u;break;}}if(!url)return;var guid=lyText(lyTag(node,"guid"))||url;var t=lyTrack(id+":"+lyHash(guid),lyText(lyTag(node,"title")),url,lyDuration(lyText(lyTag(node,"itunes:duration"))),tracks.length+1,cover);tracks.push(t);});return lyUnique(tracks);}
async function lyBookDetail(id){var books=await lyLib({id:id,extended:"1"});if(!books.length)throw new Error("未找到该有声书");var b=books[0];var item=lyBook(b),cover=item.coverUrl;var sections=lyArray(b.sections).slice().sort(function(a,b){return Number(a.section_number)-Number(b.section_number);});var tracks=sections.filter(function(s){return lyUrl(s.listen_url);}).map(function(s,i){return lyTrack(item.id+":"+(s.id||s.section_number||i+1),lyText(s.title),lyUrl(s.listen_url),lyDuration(s.playtime),i+1,cover);});if(!tracks.length&&lyUrl(b.url_rss)){var r=await Widget.http.request({url:b.url_rss,method:"GET",decodable:false});tracks=lyRSS(r.data,item.id,cover);}if(!tracks.length)throw new Error("该有声书暂无公开可播放章节");item.tracks=tracks;item.episodeItems=tracks;return item;}
async function lyPodcastDetail(id){var p=await lyLookupPodcast(id);if(!p)throw new Error("未找到该节目的公开 RSS");var item=lyPodcast(p);var response=await Widget.http.request({url:lyUrl(p.feedUrl),method:"GET",headers:{Accept:"application/rss+xml, application/xml, text/xml, */*"},decodable:false,timeout:20});var xml=lyStr(response.data);var tracks=lyRSS(xml,item.id,item.coverUrl);if(/<itunes:type\b[^>]*>\s*serial\s*<\/itunes:type>/i.test(xml))tracks.reverse();tracks=lyOrderStoryTracks(tracks);tracks=tracks.map(function(t,i){t.episode=i+1;return t;});if(!tracks.length)throw new Error("节目未提供公开音频，或 RSS 暂不可用");var channel=lyTag(xml,"channel").split(/<item\b/i)[0];item.description=lyText(lyTag(channel,"description")||lyTag(channel,"itunes:summary"));item.tracks=tracks;item.episodeItems=tracks;return item;}
async function lyOriginalDetail(link){var m=/^ly:(lv|pod):(\d+)$/.exec(lyStr(link));if(!m)throw new Error("无法识别良友有声书详情链接");return m[1]==="lv"?lyBookDetail(m[2]):lyPodcastDetail(m[2]);}

/* 1.1: archive.org public-domain and CC0 audio; public podcast discovery. */
var LY_ARCHIVE_SCOPE='mediatype:audio AND (collection:librivoxaudio OR (collection:audio_bookspoetry AND (licenseurl:"http://creativecommons.org/publicdomain/zero/1.0/" OR licenseurl:"https://creativecommons.org/publicdomain/zero/1.0/" OR licenseurl:"http://creativecommons.org/publicdomain/mark/1.0/" OR licenseurl:"https://creativecommons.org/publicdomain/mark/1.0/")))';
var LY_CHINESE='language:(Chinese OR Mandarin OR Cantonese OR chi OR zho OR cmn OR yue OR zh)';
function lyScalar(x){return Array.isArray(x)?x.join("、"):lyStr(x);}
function lyArchiveId(x){return /^[A-Za-z0-9][A-Za-z0-9_.-]{0,199}$/.test(lyStr(x));}
function lyArchiveItemV13(m){
  var id=lyStr(m.identifier),cover="https://archive.org/services/img/"+encodeURIComponent(id);
  return {id:"ly:ia:"+id,type:"url",mediaType:"album",link:"ly:ia:"+id,title:lyText(lyScalar(m.title))||id,subtitle:[lyScalar(m.creator),lyScalar(m.language),"公开录音"].filter(Boolean).join(" · "),coverRatio:1,posterPath:cover,coverUrl:cover,description:lyText(lyScalar(m.description))};
}
function lyQueryPhrase(s){return '"'+lyStr(s).replace(/["\\\r\n]/g," ").trim().slice(0,100)+'"';}
async function lyArchiveSearch(extra,page,sort){
  var query=LY_ARCHIVE_SCOPE+(extra?" AND ("+extra+")":"");
  var url="https://archive.org/advancedsearch.php?q="+encodeURIComponent(query)+"&output=json&rows=24&page="+lyPage({page:page})+"&sort%5B%5D="+encodeURIComponent(sort||"downloads desc")+"&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&fl%5B%5D=language&fl%5B%5D=description";
  var data=await lyGet(url);return lyUnique(lyArray(data.response&&data.response.docs).filter(function(m){return lyArchiveId(m.identifier)&&m.title;}).map(lyArchiveItem));
}
async function loadChineseArchive(p){return lyArchiveSearch(LY_CHINESE,lyPage(p),"downloads desc");}
async function loadArchiveLibrary(p){return lyArchiveSearch("",lyPage(p),"publicdate desc");}
async function loadEnglish(p){return lyArchiveSearch("language:(eng OR English)",lyPage(p),"downloads desc");}
function lyArchiveAllowed(m){var c=Array.isArray(m.collection)?m.collection:[m.collection],l=lyScalar(m.licenseurl);return c.indexOf("librivoxaudio")>=0||(c.indexOf("audio_bookspoetry")>=0&&/^https?:\/\/creativecommons\.org\/publicdomain\/(?:zero|mark)\/1\.0\/?$/i.test(l));}
function lyFileOrder(a,b){var x=Number(a.track),y=Number(b.track);if(x>0&&y>0&&x!==y)return x-y;var aa=lyStr(a.name).toLowerCase().match(/\d+|\D+/g)||[],bb=lyStr(b.name).toLowerCase().match(/\d+|\D+/g)||[];for(var i=0;i<Math.min(aa.length,bb.length);i++){if(aa[i]===bb[i])continue;var n=Number(aa[i]),m=Number(bb[i]);if(/^\d+$/.test(aa[i])&&/^\d+$/.test(bb[i])){if(n!==m)return n-m;}else{return aa[i]<bb[i]?-1:1;}}return aa.length-bb.length;}
async function lyArchiveDetail(id){
  if(!lyArchiveId(id))throw new Error("录音编号无效");
  var d=await lyGet("https://archive.org/metadata/"+encodeURIComponent(id)),m=d.metadata||{};
  if(!lyArchiveAllowed(m))throw new Error("此录音未确认公开许可");
  var item=lyArchiveItem(Object.assign({},m,{identifier:id})),files=lyArray(d.files).filter(function(f){return f.name&&!f.private&&/\.mp3$/i.test(f.name)&&!/(sample|preview)\.mp3$/i.test(f.name);});
  var preferred=files.filter(function(f){return /64Kbps MP3/i.test(lyStr(f.format));});if(!preferred.length)preferred=files.filter(function(f){return /VBR MP3/i.test(lyStr(f.format));});if(!preferred.length)preferred=files.filter(function(f){return f.source==="original";});if(!preferred.length)preferred=files;
  if(!preferred.length)preferred=lyArray(d.files).filter(function(f){return f.name&&!f.private&&/\.(m4a|aac|ogg|flac)$/i.test(f.name);});
  var tracks=preferred.sort(lyFileOrder).map(function(f,i){var url="https://archive.org/download/"+encodeURIComponent(id)+"/"+f.name.split("/").map(encodeURIComponent).join("/");return lyTrack(item.id+":"+lyHash(f.name),lyText(f.title)||f.name.replace(/\.[^.]+$/,""),url,lyDuration(f.length),i+1,item.coverUrl);});
  if(!tracks.length)throw new Error("该录音未提供可播放章节");item.tracks=tracks;item.episodeItems=tracks;return item;
}
async function lyPodRegion(q,region){
  var data=await lyGet("https://itunes.apple.com/search",{term:q,media:"podcast",entity:"podcast",country:region,limit:"35",explicit:"No"});
  return lyUnique(lyArray(data.results).filter(function(p){return /^\d+$/.test(lyStr(p.collectionId||p.trackId))&&lyUrl(p.feedUrl)&&p.collectionExplicitness!=="explicit"&&p.trackExplicitness!=="explicit"&&(p.collectionName||p.trackName);}).map(lyPodcast));
}
async function lyMerge(tasks,limit){var a=await Promise.allSettled(tasks),good=a.filter(function(x){return x.status==="fulfilled";});if(!good.length)throw new Error("公开音源暂时无法连接");var result=[],max=good.reduce(function(n,x){return Math.max(n,x.value.length);},0);for(var i=0;i<max;i++){good.forEach(function(x){if(x.value[i])result.push(x.value[i]);});}return lyUnique(result).slice(0,limit||80);}
async function lyPodSearch(q){return lyMerge([lyOriginalPodSearch(q),lyPodRegion(q,"HK"),lyPodRegion(q,"CN")],60);}
async function lyLookupPodcast(id){for(var i=0,regions=["TW","HK","CN","US","GB"];i<regions.length;i++){try{var d=await lyGet("https://itunes.apple.com/lookup",{id:id,country:regions[i],entity:"podcast"});var p=lyArray(d.results).find(function(x){return String(x.collectionId||x.trackId)===id&&lyUrl(x.feedUrl);});if(p)return p;}catch(e){}}return null;}
async function lyTopic(a,b){return lyMerge([lyPodSearch(a),lyPodSearch(b)],60);}
async function loadDetective(){return lyTopic("懸疑推理 有聲書","推理小說 故事");}
async function loadMartial(){return lyTopic("武俠故事","武侠 评书");}
async function loadDrama(){return lyTopic("廣播劇","有聲劇");}
async function loadBedtime(){return lyTopic("睡前故事","晚安故事");}
async function loadScience(){return lyTopic("科普","科學故事");}
async function loadBusiness(){return lyTopic("商業","個人成長");}
async function lySearchV12(p){var q=lyStr(p&&p.keyword).trim();if(!q)return [];return lyMerge([lyOriginalSearch(p),lyArchiveSearch("title:"+lyQueryPhrase(q)+" OR creator:"+lyQueryPhrase(q),1,"downloads desc")],100);}
async function lyDetailV14(link){var s=lyStr(link);return s.indexOf("ly:ia:")===0?lyArchiveDetail(s.slice(6)):lyOriginalDetail(s);}

/* 1.2: separate book genres, publisher RSS discovery and fresh releases. */
async function lyGenre(genre,p){
  var b=await lyLib({genre:genre,limit:"24",offset:String((lyPage(p)-1)*24),sort_order:"desc"});
  return b.filter(function(x){return x.id&&x.title;}).map(lyBook);
}
async function loadNewBooks(p){return loadNewBooksV151(p);}
function lyTerms(values){return values.map(function(t){return "title:"+lyQueryPhrase(t);}).join(" OR ");}
async function loadFourClassics(){
  var names=["三国演义","三國演義","西游记","西遊記","水浒传","水滸傳","红楼梦","紅樓夢"];
  return lyMerge([lyArchiveSearch(lyTerms(names),1,"downloads desc")].concat(["三國演義 有聲書","西遊記 有聲書","水滸傳 有聲書","紅樓夢 有聲書"].map(function(q){return lyOriginalPodSearch(q);})),64);
}
async function loadMyths(){return lyMerge([lyTopic("神話傳說","民間故事"),lyGenre("Myths, Legends & Fairy Tales",{page:1})],60);}
async function loadShortFiction(p){return lyMerge([lyGenre("Short Stories",p),lyArchiveSearch(LY_CHINESE+" AND ("+lyTerms(["短篇","短篇小说","短篇小說","故事集"])+")",lyPage(p),"downloads desc")],48);}
async function loadSciFi(){return lyMerge([lyTopic("科幻小說 有聲書","科幻故事"),lyGenre("Science Fiction",{page:1})],60);}
async function loadBiography(){return lyMerge([lyTopic("人物傳記","名人故事"),lyGenre("Biography",{page:1})],60);}
async function lyPinnedPodcast(id){
  var p=await lyLookupPodcast(id);
  return p?[lyPodcast(p)]:[];
}
async function loadCantonese(){return lyMerge([lyPinnedPodcast("599928962"),lyPodRegion("粵語 有聲書","HK"),lyPodRegion("廣東話 故事","HK")],55);}
async function loadKidsEnglish(){return lyMerge([lyPinnedPodcast("94571049"),lyPodRegion("fairy tales for kids","GB"),lyGenre("Myths, Legends & Fairy Tales",{page:1})],55);}
async function loadComedy(){return lyTopic("相聲 曲藝","相声 小品");}
async function loadBookTalk(){return lyTopic("名著解讀","讀書 說書");}

/* 1.3 — long-form fiction discovery and cover recovery. Only published public RSS enclosures are played. */
var LY_DEFAULT_COVER=WidgetMetadata.icon;
function lyHttpsImage(v){var u=lyUrl(v);return u.replace(/^http:\/\//i,"https://");}
function lyArchiveCoverId(b){
 var u=lyStr(b.url_iarchive)||lyStr(b.url_zip_file),m=/(?:archive\.org|\.archive\.org)\/(?:details|download|serve)\/([^/?#]+)/i.exec(u);
 if(!m)return "";try{var id=decodeURIComponent(m[1]);return lyArchiveId(id)?id:"";}catch(e){return "";}
}
function lyBookV13(b){
 var item=lyBookBase(b),id=lyArchiveCoverId(b),cover=lyHttpsImage(b.coverart_jpg)||lyHttpsImage(b.coverart_thumbnail)||(id?"https://archive.org/services/img/"+encodeURIComponent(id):LY_DEFAULT_COVER);
 item.posterPath=cover;item.coverUrl=cover;return item;
}
async function lyWorldV13(p){
 var page=lyPage(p);
 // Archive catalog uses stable image endpoints; retain classic titles from original LibriVox catalog.
 return lyMerge([lyArchiveSearch("collection:librivoxaudio",page,"downloads desc"),lyLib({genre:"General Fiction",limit:"24",offset:String((page-1)*24),sort_order:"desc"}).then(function(b){return b.filter(function(x){return x.id&&x.title;}).map(lyBook);})],48);
}
var LY_FICTION={
 longfiction:{queries:["长篇有声小说","全本免费 有声小说","完结 有声小说","長篇小說 有聲書","多人有声剧","经典长篇小说","历史穿越 有声书","免费有声小说"],pins:["1785578605","1691672217","1829638141","1834644103"]},
 cultivation:{queries:["玄幻修仙","修仙 有声小说","仙侠 有声书","修真小说","穿越修仙","系统爽文","玄幻多人有声剧","洪荒 修真"],pins:["1785578605","1834647848","1691672217"]},
 urban:{queries:["都市有声小说","都市爽文","都市逆袭","都市修仙","都市言情 有声小说","都市异能","都市重生","現代小說 有聲書"],pins:["1691672217","1821390550","1834647848","1834394755"]},
 historytelling:{queries:["历史评书","历史故事 评书","三国演义 评书","隋唐演义 评书","水浒传 评书","明朝 历史 评书","單田芳 評書","历史演义 有声书"],pins:["1765074734","1765074720","1785584041","1785584186"]}
};
function lyStoryRank(p){
 var t=lyStr(p.title),n=Number(p.lyTrackCount)||0,score=Math.min(n,300)/15;
 if(/全本免费|全本免費|免费全集|免費全集/.test(t))score+=22;
 if(/有声小说|有聲小說|有声书|有聲書|有声剧|有聲劇|评书|評書|演义|演義|多播/.test(t))score+=9;
 if(/付费|付費|VIP|试听|試聽|会员专享|會員專享/i.test(t))score-=12;
 if(n>=30)score+=8;return score;
}
function lyFictionItemV13(p){
 var item=lyPodcast(p),n=Number(p.trackCount)||0;item.lyTrackCount=n;
 item.subtitle=[p.artistName,n?n+"集（目录）":"公开节目","仅公开章节"].filter(Boolean).join(" · ");
 if(!item.posterPath){item.posterPath=LY_DEFAULT_COVER;item.coverUrl=LY_DEFAULT_COVER;}return item;
}
async function lyFictionRegion(q,region){
 var d=await lyGet("https://itunes.apple.com/search",{term:q,media:"podcast",entity:"podcast",country:region,limit:"50",explicit:"No"});
 return lyArray(d.results).filter(function(p){return /^\d+$/.test(lyStr(p.collectionId||p.trackId))&&lyUrl(p.feedUrl)&&p.collectionExplicitness!=="explicit"&&p.trackExplicitness!=="explicit"&&(p.collectionName||p.trackName);}).map(lyFictionItem);
}
async function lyFictionPins(ids){
 if(!ids.length)return [];
 // Batch lookup; avoid individual requests for every recommended title.
 var d=await lyGet("https://itunes.apple.com/lookup",{id:ids.join(","),country:"CN",entity:"podcast"});
 return lyArray(d.results).filter(function(p){return ids.indexOf(lyStr(p.collectionId||p.trackId))>=0&&lyUrl(p.feedUrl)&&p.collectionExplicitness!=="explicit"&&p.trackExplicitness!=="explicit";}).map(lyFictionItem);
}
async function lyFictionShelf(key,p){
 var cfg=LY_FICTION[key],page=lyPage(p);
 if(page>4)return [];
 var q=cfg.queries.slice((page-1)*2,page*2),tasks=[];
 if(page===1)tasks.push(lyFictionPins(cfg.pins));
 q.forEach(function(t){tasks.push(lyFictionRegion(t,"CN"));tasks.push(lyFictionRegion(t,"TW"));});
 if(page===1&&key==="historytelling")tasks.push(lyArchiveSearch(lyTerms(["三國演義","三国演义","隋唐演義","隋唐演义","水滸傳","水浒传"]),1,"downloads desc"));
 if(page===1&&key==="longfiction")tasks.push(lyArchiveSearch(LY_CHINESE+" AND ("+lyTerms(["紅樓夢","红楼梦","西遊記","西游记","老殘遊記","老残游记"])+")",1,"downloads desc"));
 var items=await lyMerge(tasks,180);
 var re={longfiction:/小说|小說|有声书|有聲書|有声剧|有聲劇|评书|評書|演义|演義|长篇|長篇|多播|完结|完結|全本/,cultivation:/玄幻|修仙|仙侠|仙俠|修真|仙尊|仙帝|神祇|洪荒|穿越|系统|系統|异界|異界/,urban:/都市|现代|現代|总裁|總裁|重生|逆袭|逆襲|异能|異能|神医|神醫|仙尊/,historytelling:/历史|歷史|评书|評書|演义|演義|三国|三國|隋唐|水浒|水滸|明朝|单田芳|單田芳|史记|史記/}[key];
 var pinned={};cfg.pins.forEach(function(id){pinned["ly:pod:"+id]=true;});
 return items.filter(function(x){return pinned[x.id]||re.test(x.title)||x.id.indexOf("ly:ia:")===0;}).sort(function(a,b){return (pinned[b.id]?30:0)+lyStoryRank(b)-(pinned[a.id]?30:0)-lyStoryRank(a);}).slice(0,80);
}
async function lyLongV13(p){return lyFictionShelf("longfiction",p);}
async function lyCultivationV13(p){return lyFictionShelf("cultivation",p);}
async function lyUrbanV13(p){return lyFictionShelf("urban",p);}
async function loadHistoryTelling(p){return lyFictionShelf("historytelling",p);}
async function lyNovelsV13(){return lyMerge([lyOldNovels(),loadLongFiction({page:1})],72);}
async function lyStoryV13(){return lyMerge([lyOldStory(),loadHistoryTelling({page:1})],72);}
function lyChapterNum(s){
 var m=/(?:第\s*)?(\d{1,6})\s*(?:章|集|回|话|話|节|節|期)/.exec(s)||/(?:^|[\s_丨|])0*(\d{2,6})(?=[\s_丨|:：、.\-]|$)/.exec(s);
 return m?Number(m[1]):null;
}
function lyOrderStoryTracks(tracks){
 // Only sort confidently numbered, single-series feeds; preserve normal podcast chronology.
 var n=tracks.map(function(t){return lyChapterNum(t.title);}),known=n.filter(function(x){return x!==null;});
 if(known.length<3||known.length/tracks.length<0.8||new Set(known).size/known.length<0.9)return tracks;
 return tracks.map(function(t,i){return {t:t,n:n[i],i:i};}).sort(function(a,b){return (a.n===null?1e9:a.n)-(b.n===null?1e9:b.n)||a.i-b.i;}).map(function(x){return x.t;});
}
async function lySearchBefore152(p){
 var q=lyStr(p&&p.keyword).trim();if(!q)return [];
 return lyMerge([lySearchV12(p),lyFictionRegion(q,"CN")],100);
}

/* 1.4: deterministic, mutually exclusive fiction categories; expanded storytelling; artwork recovery. */
function lyCoverFieldsV14(item,cover){
 cover=lyHttpsImage(cover)||LY_DEFAULT_COVER;
 item.posterPath=cover;item.coverUrl=cover;item.posterUrl=cover;item.detailPoster=cover;item.backdropPath=cover;
 return item;
}
function lyBook(b){var item=lyBookV13(b);return lyCoverFields(item,item.coverUrl);}
function lyArchiveItem(m){var item=lyArchiveItemV13(m);return lyCoverFields(item,item.coverUrl);}
function lyFictionItem(p){
 var item=lyFictionItemV13(p);
 item.lyFeed=lyStr(p.feedUrl);
 item.lyAuthor=lyText(p.artistName);
 return lyCoverFields(item,item.coverUrl);
}
function lyWorkTitle(t){
 var s=lyStr(t).toLowerCase();
 var trad={"聲":"声","書":"书","說":"说","俠":"侠","現":"现","總":"总","靈":"灵","異":"异","醫":"医","轉":"转","龍":"龙","劍":"剑","傳":"传","錄":"录","記":"记","師":"师","萬":"万","國":"国","無":"无","體":"体","鬥":"斗","羅":"罗","與":"与","門":"门","後":"后","風":"风","長":"长","劇":"剧","費":"费","結":"结","讀":"读","聽":"听","愛":"爱","歸":"归","盜":"盗","險":"险","歷":"历","夢":"梦","紅":"红","樓":"楼","遊":"游","滸":"浒","義":"义","評":"评","團":"团","歐":"欧","開":"开","關":"关"};
 s=s.replace(/[聲書說俠現總靈異醫轉龍劍傳錄記師萬國無體鬥羅與門後風長劇費結讀聽愛歸盜險歷夢紅樓遊滸義評團歐開關]/g,function(c){return trad[c]||c;});
 var m=/[《〈「『]([^》〉」』]{2,70})[》〉」』]/.exec(s);
 if(m)s=m[1];else s=s.split(/[|｜丨]/)[0];
 return s.replace(/全本免费|免费全集|免费收听|免费畅听|全本完结|完结版|有声小说|有声书|多人有声剧|有声剧|多人演播|正版|全集|完整版|已完结|全本|免费|完结/g,"").replace(/[\s\p{P}\p{S}]/gu,"");
}
function lyFictionCategory(item){
 var t=lyStr(item.title);
 if(/评书|評書|曲艺|曲藝|相声|相聲/.test(t))return "story";
 // Urban-setting hybrids belong to urban, not cultivation.
 if(/都市|現代都市|现代都市|都市修仙|都市异能|都市異能|都市神医|都市神醫|总裁|總裁|职场|職場|豪门|豪門|都市重生|重生都市|都市逆袭|都市逆襲|都市言情|都市生活|校园|校園/.test(t))return "urban";
 if(/玄幻|修仙|仙侠|仙俠|修真|仙尊|仙帝|剑仙|劍仙|丹道|洪荒|仙界|修道|异界|異界|斗罗|鬥羅|斗破|鬥破|凡人修仙|武魂|炼气|煉氣|灵气复苏|靈氣復蘇|修炼|修煉/.test(t))return "cultivation";
 if(/小说|小說|有声书|有聲書|有声剧|有聲劇|长篇|長篇|完结|完結|全本|多播|历史穿越|歷史穿越|言情|悬疑|懸疑|推理|武侠|武俠|文学|文學|演义|演義/.test(t)||item.lyTrackCount>=30||item.id.indexOf("ly:ia:")===0)return "longfiction";
 return "";
}
function lyFictionDedup(items){
 var byId={},byFeed={},byTitle={};
 var ranked=items.slice().sort(function(a,b){return lyStoryRank(b)-lyStoryRank(a)||lyStr(a.id).localeCompare(lyStr(b.id));});
 return ranked.filter(function(x){
  var id=lyStr(x.id),feed=lyStr(x.lyFeed).replace(/\/$/,""),title=lyWorkTitle(x.title);
  if(byId[id]||(feed&&byFeed[feed])||(title.length>=3&&byTitle[title]))return false;
  byId[id]=true;if(feed)byFeed[feed]=true;if(title.length>=3)byTitle[title]=true;return true;
 });
}
var LY_SHARED_QUERIES=[
 ["长篇有声小说","全本免费 有声小说","玄幻修仙","修仙 有声小说","都市有声小说","都市爽文"],
 ["完结 有声小说","历史穿越 有声书","仙侠 有声书","修真小说","都市言情 有声小说","都市重生"],
 ["長篇小說 有聲書","多人有声剧","洪荒 修真","玄幻多人有声剧","都市异能","都市逆袭"],
 ["经典长篇小说","悬疑长篇小说","仙侠玄幻","异界修炼","都市神医","都市职场"]
];
var LY_POOL_PROMISES={};
async function lySharedFiction(p){
 var page=lyPage(p);if(page>4)return [];
 var key="fictionpool:v141:"+page,now=Date.now(),saved;
 try{saved=Widget.storage.get(key);if(saved&&saved.items&&now-saved.at<1800000)return saved.items;}catch(e){}
 if(LY_POOL_PROMISES[key])return LY_POOL_PROMISES[key];
 var task=(async function(){
  var qs=LY_SHARED_QUERIES[page-1],tasks=[];
  for(var i=0;i<qs.length;i++){tasks.push(lyFictionRegion(qs[i],"CN"));tasks.push(lyFictionRegion(qs[i],"TW"));}
  if(page===1){
   var pins=[];["longfiction","cultivation","urban"].forEach(function(k){pins=pins.concat(LY_FICTION[k].pins);});
   tasks.push(lyFictionPins(Array.from(new Set(pins))));
  }
  var raw=await lyMerge(tasks,700);
  var items=lyFictionDedup(raw);
  // Assign once from the common catalog; all three shelves use the same decision.
  items.forEach(function(x){x.lyCategory=lyFictionCategory(x);});
  items=items.filter(function(x){return x.lyCategory&&x.lyCategory!=="story";});
  try{Widget.storage.set(key,{at:Date.now(),items:items});}catch(e){}
  return items;
 })();
 LY_POOL_PROMISES[key]=task;
 try{return await task;}finally{delete LY_POOL_PROMISES[key];}
}
async function lyExclusiveShelf(key,p){
 var page=lyPage(p);if(page>4)return [];
 var current=await lySharedFiction({page:page});
 // Avoid repeated feed IDs or normalized work titles on later pages as well.
 if(page>1){var earlier=[];for(var i=1;i<page;i++){try{earlier=earlier.concat(await lySharedFiction({page:i}));}catch(e){}}
  var seenId={},seenFeed={},seenTitle={};earlier.forEach(function(x){seenId[x.id]=1;if(x.lyFeed)seenFeed[x.lyFeed.replace(/\/$/,"")]=1;var t=lyWorkTitle(x.title);if(t.length>=3)seenTitle[t]=1;});
  current=current.filter(function(x){return !seenId[x.id]&&!(x.lyFeed&&seenFeed[x.lyFeed.replace(/\/$/,"")])&&!seenTitle[lyWorkTitle(x.title)];});
 }
 return current.filter(function(x){return x.lyCategory===key;}).slice(0,80);
}
async function loadLongFiction(p){return lyExclusiveShelf("longfiction",p);}
async function loadCultivation(p){return lyExclusiveShelf("cultivation",p);}
async function loadUrban(p){return lyExclusiveShelf("urban",p);}
async function loadNovels(){return lyOldNovels();}
var LY_STORY_QUERIES=[
 ["历史评书","三国演义 评书","隋唐演义 评书","民间故事","评书 故事"],
 ["水浒传 评书","明朝历史 评书","岳飞传 评书","杨家将 评书","历史传奇"],
 ["单田芳 评书","刘兰芳 评书","袁阔成 评书","田连元 评书","古代公案"],
 ["包公案 评书","狄公案 故事","中国民间传说","传统故事","歷史說書"]
];
async function loadStory(p){
 var page=lyPage(p);if(page>4)return [];
 var q=LY_STORY_QUERIES[page-1],tasks=q.map(function(t){return lyFictionRegion(t,"CN");});
 tasks.push(lyFictionRegion(q[0],"TW"),lyFictionRegion(q[1],"TW"));
 if(page===1){tasks.push(lyOldStory(),lyFictionPins(LY_FICTION.historytelling.pins),lyArchiveSearch(lyTerms(["三国演义","三國演義","隋唐演义","水浒传","水滸傳","狄公案"]),1,"downloads desc"));}
 var result=await lyMerge(tasks,300);
 return lyFictionDedup(result.filter(function(x){return /评书|評書|历史|歷史|说书|說書|故事|演义|演義|三国|三國|隋唐|水浒|水滸|岳飞|岳飛|杨家将|楊家將|单田芳|單田芳|刘兰芳|劉蘭芳|袁阔成|袁闊成|田连元|田連元|公案|传奇|傳奇/.test(x.title)||x.id.indexOf("ly:ia:")===0;})).slice(0,80);
}
function lyImageFileURL(id,name){return "https://archive.org/download/"+encodeURIComponent(id)+"/"+lyStr(name).split("/").map(encodeURIComponent).join("/");}
async function lyWorldArtwork(item,b){
 var id=b?lyArchiveCoverId(b):item.id.indexOf("ly:ia:")===0?item.id.slice(6):"";
 if(b&&(lyHttpsImage(b.coverart_jpg)||lyHttpsImage(b.coverart_thumbnail)))return lyCoverFields(item,lyHttpsImage(b.coverart_jpg)||lyHttpsImage(b.coverart_thumbnail));
 if(!id)return lyCoverFields(item,item.coverUrl);
 var key="worldcover:v141:"+id;
 try{var saved=Widget.storage.get(key);if(saved&&saved.url&&Date.now()-saved.at<604800000)return lyCoverFields(item,saved.url);}catch(e){}
 try{
  var d=await lyGet("https://archive.org/metadata/"+encodeURIComponent(id));
  var files=lyArray(d.files).filter(function(f){return f.name&&!f.private&&/\.(jpe?g|png)$/i.test(f.name);});
  var cover=files.find(function(f){return /(?:cover|folder|front)/i.test(f.name)&&!/(?:back|thumb|small)/i.test(f.name);})||files.find(function(f){return /__ia_thumb\.jpg$/i.test(f.name);})||files.find(function(f){return f.source==="original";})||files[0];
  if(cover){var u=lyImageFileURL(id,cover.name);try{Widget.storage.set(key,{url:u,at:Date.now()});}catch(e){}return lyCoverFields(item,u);}
 }catch(e){}
 return lyCoverFields(item,"https://archive.org/services/img/"+encodeURIComponent(id));
}
async function lyMapLimit(a,n,fn){var out=new Array(a.length),i=0;await Promise.all(Array.from({length:Math.min(n,a.length)},async function(){while(i<a.length){var j=i++;try{out[j]=await fn(a[j]);}catch(e){out[j]=a[j].item||a[j];}}}));return out;}
async function lyWorldV14(p){
 var page=lyPage(p);
 var rows=await lyMerge([
  lyLib({genre:"General Fiction",limit:"16",offset:String((page-1)*16),sort_order:"desc",extended:"1"}).then(function(b){return b.filter(function(x){return x.id&&x.title;}).map(function(b){var item=lyBook(b);item.lyRawBook=b;return item;});}),
  lyArchiveSearch("collection:librivoxaudio",page,"downloads desc")
 ],32);
 rows=lyFictionDedup(rows);
 var wrapped=rows.map(function(x){var b=x.lyRawBook;delete x.lyRawBook;return {item:x,b:b};});
 return lyMapLimit(wrapped,5,function(x){return lyWorldArtwork(x.item,x.b);});
}

/* Versioned entrypoints preserve module IDs and avoid reuse of old function cache keys. */






/* 1.5 — shared full-catalog snapshots, work-level grouping, normalized JPEG artwork. */
var LY150_NS="com.liangyou.audiobook";
function ly150Get(k){try{if(Widget.sharedCache){var x=Widget.sharedCache.get(LY150_NS,k);if(x)return x;}}catch(e){}try{return Widget.storage.get(k);}catch(e){return null;}}
function ly150Set(k,v){try{if(Widget.sharedCache)Widget.sharedCache.set(LY150_NS,k,v);}catch(e){}try{Widget.storage.set(k,v);}catch(e){}}
function lyCoverFields(item,cover){return lyCoverFieldsV14(item,cover);}
function ly150Image(url){
 url=lyHttpsImage(url);
 if(!url||url===LY_DEFAULT_COVER)return LY_DEFAULT_COVER;
 if(/^https:\/\/wsrv\.nl\/\?/.test(url))return url;
 // Resize and normalize public Internet Archive artwork to JPEG, without forwarding user credentials.
 return "https://wsrv.nl/?url="+encodeURIComponent(url)+"&w=600&h=600&fit=contain&output=jpg";
}
function ly150WorldCover(item){var raw=item.coverUrl||item.posterPath||LY_DEFAULT_COVER;var u=ly150Image(raw);lyCoverFieldsV14(item,u);return item;}
async function loadWorldV150(p){var rows=await lyWorldV14(p);return rows.map(ly150WorldCover);}
async function lyDetailBefore152(link){var item=await lyDetailV14(link);if(item&&/^ly:(?:ia|lv):/.test(lyStr(link))){ly150WorldCover(item);lyArray(item.tracks).forEach(function(t){lyCoverFieldsV14(t,item.coverUrl);});}return item;}
function ly150Normalize(t){
 var v=lyStr(t).normalize("NFKC").toLowerCase();
 v=v.replace(/(?:【[^】]*】|\[[^\]]*\]|（[^）]*）|\([^)]*\))/g,function(m){return /全本|免费|免費|完结|完結|多人|演播|有声|有聲|连载|連載|精品|ai|玄幻|都市|修仙|仙侠|仙俠|小说|小說|评书|評書/.test(m)?"":m;});
 var q=/[《〈「『]([^》〉」』]{2,80})[》〉」』]/.exec(v);
 if(q)v=q[1];
 else v=v.split(/[|｜丨•·]/)[0];
 v=v.replace(/^(?:全本免费|全本免費|免费全集|免費全集|免费|免費|完结|完結|有声小说|有聲小說|多人有声剧|多人有聲劇|精品有声书|精品有聲書|玄幻小说|玄幻小說|都市小说|都市小說|长篇小说|長篇小說|玄幻修仙|都市爽文|仙侠小说|仙俠小說|有声书|有聲書|听书|聽書)[\s:：\-—]*/g,"");
 v=v.replace(/(?:全本免费|全本免費|免费全集|免費全集|完整版|精编版|精編版|多人演播|多人有声剧|多人有聲劇|有声小说|有聲小說|有声书|有聲書|有声剧|有聲劇|全本|免费|免費|完结|完結|连载|連載|全集|正版|玄幻小说|玄幻小說|都市小说|都市小說|仙侠小说|仙俠小說|长篇小说|長篇小說|都市爽文|玄幻修仙|第[0-9一二三四五六七八九十]+[部卷季])$/g,"");
 return lyWorkTitle(v);
}
function ly150Feed(u){return lyStr(u).trim().toLowerCase().replace(/^https?:\/\//,"").split(/[?#]/)[0].replace(/\/+$/,"");}
function ly150Similar(a,b){
 if(!a||!b)return false;if(a===b)return true;
 var x=a.length<=b.length?a:b,y=a.length<=b.length?b:a;
 return x.length>=5&&y.length-x.length<=8&&(y.indexOf(x)===0||y.lastIndexOf(x)===y.length-x.length)&&/^(?:玄幻|修仙|仙侠|都市|爽文|长篇|小说|有声|多人|免费|全本|完结|经典|精品|广播剧|评书|第|续集)/.test(y.indexOf(x)===0?y.slice(x.length):y.slice(0,y.length-x.length));
}
function ly150Group(raw){
 var rows=raw.slice().sort(function(a,b){return lyStoryRank(b)-lyStoryRank(a)||lyStr(a.id).localeCompare(lyStr(b.id));});
 var groups=[],ids=Object.create(null),feeds=Object.create(null),titles=Object.create(null);
 rows.forEach(function(x){var id=lyStr(x.id),feed=ly150Feed(x.lyFeed),t=ly150Normalize(x.title);
  var g=ids[id]|| (feed&&feeds[feed]) || (t&&titles[t]);
  if(!g&&t.length>=5){g=groups.find(function(z){return z.names.some(function(n){return ly150Similar(t,n);});});}
  if(!g){g={best:x,names:[],cats:[]};groups.push(g);}
  if(t&&g.names.indexOf(t)<0)g.names.push(t);
  var c=lyFictionCategory(x);if(c&&g.cats.indexOf(c)<0)g.cats.push(c);
  ids[id]=g;if(feed)feeds[feed]=g;if(t)titles[t]=g;
 });
 return groups.map(function(g){var x=g.best,c=g.cats;
  x.lyCategory=c.indexOf("story")>=0?"story":c.indexOf("urban")>=0?"urban":c.indexOf("cultivation")>=0?"cultivation":c.indexOf("longfiction")>=0?"longfiction":"";
  return x;
 });
}
var LY150_FICTION_TASK=null;
async function ly150Catalog(){
 var key="catalog-v150",old=ly150Get(key);if(old&&old.items&&Date.now()-old.at<21600000)return old.items;
 if(LY150_FICTION_TASK)return LY150_FICTION_TASK;
 LY150_FICTION_TASK=(async function(){
 var specs=[];LY_SHARED_QUERIES.forEach(function(qs){qs.forEach(function(q,i){specs.push({q:q,r:"CN"});if(i%2===0)specs.push({q:q,r:"TW"});});});
 var ok=0;var chunks=await lyMapLimit(specs,6,async function(v){try{var a=await lyFictionRegion(v.q,v.r);ok++;return a;}catch(e){return [];}});
 if(!ok){if(old&&old.items)return old.items;throw new Error("小说音源暂不可用");}
 // Do not trim independently by category or page before canonical grouping.
 var items=ly150Group(chunks.reduce(function(a,b){return a.concat(b);},[])).filter(function(x){return x.lyCategory&&x.lyCategory!=="story";});
 // Cache a single immutable list; all three shelves page into this exact list.
 if(items.length)ly150Set(key,{at:Date.now(),items:items});
 return items;
 })();try{return await LY150_FICTION_TASK;}finally{LY150_FICTION_TASK=null;}
}
async function ly150Shelf(k,p){var a=await ly150Catalog(),page=lyPage(p);return a.filter(function(x){return x.lyCategory===k;}).slice((page-1)*40,page*40);}
async function loadLongFictionV150(p){return ly150Shelf("longfiction",p);}
async function loadCultivationV150(p){return ly150Shelf("cultivation",p);}
async function loadUrbanV150(p){return ly150Shelf("urban",p);}
var LY150_STORY=[
 ["历史评书","三国演义 评书","隋唐演义 评书","水浒传 评书","单田芳 评书","袁阔成 评书","民间故事","中国历史故事"],
 ["刘兰芳 评书","田连元 评书","岳飞传 评书","杨家将 评书","明朝评书","清朝评书","春秋战国 评书","楚汉争霸 评书"],
 ["包公案 评书","狄公案 评书","七侠五义 评书","施公案 评书","彭公案 评书","白眉大侠 评书","传统评书","古代传奇故事"],
 ["封神演义 评书","西游记 评书","济公传 评书","聊斋故事","民间传说","神话故事 说书","中华传统故事","歷史說書"],
 ["东周列国志 评书","大明英烈 评书","隋唐英雄传 评书","说唐 评书","兴唐传 评书","中国古代战争故事","中国历史人物故事","历史典故"],
 ["评书名家","长篇评书","经典说书","历史演义","古代公案故事","民间传奇","历史故事全集","传统曲艺 评书"]
];
async function loadStoryV150(p){
 var page=lyPage(p);if(page>LY150_STORY.length)return [];
 var qs=LY150_STORY[page-1],specs=qs.map(function(q){return {q:q,r:"CN"};});specs.push({q:qs[0],r:"TW"},{q:qs[1],r:"HK"});
 var chunks=await lyMapLimit(specs,5,async function(v){try{return await lyFictionRegion(v.q,v.r);}catch(e){return [];}});
 var rows=chunks.reduce(function(a,b){return a.concat(b);},[]);
 if(page<=2){try{rows=rows.concat(await lyArchiveSearch(lyTerms(page===1?["三國演義","三国演义","隋唐演义","水浒传","狄公案"]:["聊齋志異","聊斋志异","老殘遊記","西游记","西遊記"]),1,"downloads desc"));}catch(e){}}
 return ly150Group(rows.filter(function(x){return /评书|評書|历史|歷史|说书|說書|故事|演义|演義|三国|三國|隋唐|水浒|水滸|岳飞|岳飛|杨家将|楊家將|单田芳|單田芳|刘兰芳|劉蘭芳|袁阔成|袁闊成|田连元|田連元|公案|传奇|傳奇|七侠五义|七俠五義|白眉大侠|白眉大俠|聊斋|聊齋|济公|濟公|封神|东周|東周/.test(x.title)||x.id.indexOf("ly:ia:")===0;})).slice(0,90);
}

/* 1.5.1 focused recovery of four shelves only. Stable IDs from the corresponding LibriVox catalog pages. */
var LY151_CLASSICS={
 novels:[["digongan_2406_librivox","狄公案","佚名"],["lao_can_you_ji_hc_librivox","老残游记","刘鹗"],["liaozhai_zhiyi_0906_librivox-1","聊斋志异","蒲松龄"]],
 culture:[["three_chinese_classics_0907_librivox","三字经·百家姓·千字文","传统国学"],["art_of_war_chinese_1506_librivox","孙子兵法","孙武"],["di_zi_gui_0805_librivox","弟子规","李毓秀"]],
 literature:[["chao_hua_si_she_jl_librivox","朝花夕拾","鲁迅"],["call_to_arms_jl_librivox","呐喊","鲁迅"],["panghuang_1910_librivox","彷徨","鲁迅"],["300_tang_poems_vol_1_librivox","唐诗三百首·卷一","孙洙编"]]
};
var LY151_TOPICS={
 novels:["古典小說 有聲書","中國古典小說"],
 culture:["國學經典","中國歷史 國學"],
 literature:["唐詩宋詞","文學朗讀"]
};
function ly151Classic(row){
 var item=lyArchiveItem({identifier:row[0],title:row[1],creator:row[2],language:"中文"});
 return item;
}
async function ly151Classics(key){
 var fixed=LY151_CLASSICS[key].map(ly151Classic),q=LY151_TOPICS[key],tasks=q.map(function(t){return lyFictionRegion(t,"TW");});
 tasks.push(lyArchiveSearch(LY_CHINESE+" AND ("+lyTerms(key==="novels"?["小說","小说","演義","演义","聊齋","聊斋"]:key==="culture"?["論語","论语","道德經","道德经","史記","史记","孫子兵法"]:["唐詩","唐诗","宋詞","宋词","魯迅","鲁迅","詩詞","诗词"])+")",1,"downloads desc"));
 var extra=[];try{extra=await lyMerge(tasks,60);}catch(e){}
 return lyUnique(fixed.concat(extra));
}
async function loadNovelsV151(){return ly151Classics("novels");}
async function loadCultureV151(){return ly151Classics("culture");}
async function loadLiteratureV151(){return ly151Classics("literature");}
async function loadNewBooksV151(p){
 var page=lyPage(p),key="newbooks:v151:"+page,old=ly150Get(key);
 var jobs=[
 lyArchiveSearch(LY_CHINESE,page,"publicdate desc"),
 lyArchiveSearch("collection:librivoxaudio",page,"publicdate desc"),
 lyLib({limit:"24",offset:String((page-1)*24),sort_order:"desc"}).then(function(b){return b.filter(function(x){return x.id&&x.title;}).map(lyBook);})
 ];
 try{var a=await lyMerge(jobs,60);if(a.length){ly150Set(key,{at:Date.now(),items:a});return a;}if(old&&old.items&&old.items.length)return old.items;return [];}
 catch(e){if(old&&old.items&&old.items.length)return old.items;throw new Error("新书音源暂不可用，请刷新重试");}
}

/* 1.5.2: shared request cache, stable catalog assignment, public feed quality and reliable artwork. */
var LY152_PENDING=Object.create(null),LY152_MEM=Object.create(null);
function ly152Read(k){return LY152_MEM[k]||ly150Get(k);}
function ly152Write(k,v){LY152_MEM[k]=v;ly150Set(k,v);}
function ly152CachePolicy(url,params){
 if(/itunes\.apple\.com\/search|archive\.org\/advancedsearch\.php/.test(url))return 21600000;
 if(/itunes\.apple\.com\/lookup/.test(url))return 3600000;
 if(url===LY_API&&!(params&&params.extended))return 21600000;
 return 0;
}
async function lyGet(url,params){
 var ttl=ly152CachePolicy(url,params),key="req:v152:"+lyHash(url+"|"+JSON.stringify(params||{})),old=ttl?ly152Read(key):null,now=Date.now();
 if(old&&old.data&&now-old.at<(old.empty?900000:ttl))return old.data;
 if(LY152_PENDING[key])return LY152_PENDING[key];
 var task=(async function(){try{
  var d=await lyGetUncached(url,params);
  if(ttl){var a=d.results||d.books||(d.response&&d.response.docs),empty=Array.isArray(a)&&!a.length;
   if(empty&&old&&!old.empty&&now-old.at<604800000)return old.data;
   ly152Write(key,{at:Date.now(),data:d,empty:empty});}
  return d;
 }catch(e){if(old&&old.data&&now-old.at<604800000)return old.data;throw e;}})();
 LY152_PENDING[key]=task;try{return await task;}finally{delete LY152_PENDING[key];}
}
function ly152Cover(item,cover){
 cover=lyHttpsImage(cover)||LY_DEFAULT_COVER;
 // Only the documented Rex image fields, with a direct HTTPS address.
 item.posterPath=cover;item.coverUrl=cover;item.detailPoster=cover;item.backdropPath=cover;
 return item;
}
var LY152_WORLD_NAMES=[
 [/^pride and prejudice(?:\s*[\[(]|\s+by |$)/i,"傲慢与偏见","pride"],
 [/^jane eyre(?:\s*[\[(]|\s+by |$)/i,"简·爱","jane"],
 [/^(?:the )?adventures of sherlock holmes(?:\s*[\[(]|\s+by |$)/i,"福尔摩斯探案集","sherlock"],
 [/^alice(?:'s)?(?: adventures)? in wonderland(?:\s*[\[(]|\s+by |$)/i,"爱丽丝漫游奇境","alice"],
 [/^treasure island(?:\s*[\[(]|\s+by |$)/i,"金银岛","treasure"]
];
function ly152WorldItem(item){
 var title=lyStr(item.title),m=LY152_WORLD_NAMES.find(function(x){return x[0].test(title);});
 if(m){item.title=m[1];item.subtitle=[title,item.subtitle].filter(Boolean).join(" · ");return ly152Cover(item,"https://raw.githubusercontent.com/MaddestAlistar/LiangYou-ResourceHub/main/rex-modules/covers/"+m[2]+".png");}
 return ly152Cover(item,item.coverUrl||item.posterPath||LY_DEFAULT_COVER);
}
async function loadWorldV152(p){
 var page=lyPage(p),key="world:list:v152:"+page,old=ly152Read(key);
 try{
  // No per-book metadata requests in the list view; use public cover endpoints first.
  var rows=await lyMerge([lyArchiveSearch("collection:librivoxaudio",page,"downloads desc"),lyLib({genre:"General Fiction",limit:"24",offset:String((page-1)*24),sort_order:"desc"}).then(function(b){return b.filter(function(x){return x.id&&x.title;}).map(lyBook);})],48);
  rows=lyFictionDedup(rows).map(ly152WorldItem);
  if(rows.length){ly152Write(key,{at:Date.now(),items:rows});return rows;}
  return old&&old.items?old.items:[];
 }catch(e){if(old&&old.items)return old.items;throw e;}
}
// Compatibility with saved older entrypoints; no missing loadWorld function.
async function loadWorld(p){return loadWorldV152(p);}
function ly152Quality(x){
 var count=Number(x.lyTrackCount)||0,t=lyStr(x.title),q=Math.min(count,250)/10;
 if(x.lyFeed)q+=12;if(x.coverUrl&&x.coverUrl!==LY_DEFAULT_COVER)q+=5;
 if(/全本|完结|完結|全集/.test(t))q+=5;
 if(/付费|付費|会员专享|會員專享|试听|試聽|试看|試看|预告|預告/.test(t))q-=18;
 return q;
}
function ly152Work(t){
 var n=ly150Normalize(t);
 return n.replace(/^(?:多人演播|免费畅听|全本免费|完结小说|有声小说|有声书|精品|听书|连载小说)+/,"").replace(/(?:多人演播|多人播讲|双播|单播|精编版|有声版|听书版|完整版|全本完结|免费畅听|免费收听|全集完结)+$/,"");
}
function ly152Group(raw){
 // Union-find merges transitive duplicates (same ID, feed, title or aliases).
 var rows=raw.filter(function(x){return x&&x.id&&x.title;}),parent=rows.map(function(x,i){return i;}),keys=Object.create(null),names=[];
 function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;}
 function unite(i,j){var a=root(i),b=root(j);if(a!==b)parent[b]=a;}
 rows.forEach(function(x,i){
  var n=ly152Work(x.title),feed=ly150Feed(x.lyFeed),k=["id:"+x.id];
  if(feed)k.push("feed:"+feed);if(n)k.push("work:"+n);
  k.forEach(function(v){if(keys[v]!==undefined)unite(i,keys[v]);else keys[v]=i;});
  if(n.length>=5){names.forEach(function(z){if(ly150Similar(n,z.n))unite(i,z.i);});names.push({n:n,i:i});}
 });
 var groups=Object.create(null);
 rows.forEach(function(x,i){var k=root(i);(groups[k]||(groups[k]=[])).push(x);});
 return Object.keys(groups).map(function(k){var a=groups[k],cats=a.map(lyFictionCategory);
  a.sort(function(x,y){return ly152Quality(y)-ly152Quality(x)||lyStr(x.id).localeCompare(lyStr(y.id));});
  var best=Object.assign({},a[0]);
  // Retain only high-confidence exact-work alternatives, not approximate title matches.
  var mainWork=ly152Work(best.title),seenAlt=Object.create(null),alts=[];
  a.forEach(function(x){
   if(ly152Work(x.title)!==mainWork&&x.id!==best.id)return;
   [x].concat(lyArray(x.lyAlternates)).forEach(function(v){
    if(!v||v.id===best.id||!/^ly:(?:lv|pod):\d+$|^ly:ia:[A-Za-z0-9][A-Za-z0-9_.-]{0,199}$/.test(lyStr(v.id))||seenAlt[v.id])return;
    seenAlt[v.id]=true;alts.push({id:v.id,title:v.title,subtitle:v.subtitle,coverUrl:v.coverUrl,lyAuthor:v.lyAuthor});
   });
  });
  best.lyAlternates=alts.slice(0,5);
  best.lyCategory=cats.indexOf("story")>=0?"story":cats.indexOf("urban")>=0?"urban":cats.indexOf("cultivation")>=0?"cultivation":cats.indexOf("longfiction")>=0?"longfiction":"";
  return best;
 }).sort(function(a,b){return ly152Quality(b)-ly152Quality(a)||lyStr(a.id).localeCompare(lyStr(b.id));});
}
var LY152_CATALOG_TASK=null;
async function ly152Catalog(){
 var key="fiction:catalog:v153",old=ly152Read(key);
 if(old&&old.items&&old.items.length&&Date.now()-old.at<21600000)return old.items;
 if(LY152_CATALOG_TASK)return LY152_CATALOG_TASK;
 LY152_CATALOG_TASK=(async function(){
  var specs=[];LY_SHARED_QUERIES.forEach(function(qs){qs.forEach(function(q,i){specs.push({q:q,r:"CN"});if(i%2===0)specs.push({q:q,r:"TW"});});});
  var good=0,parts=await lyMapLimit(specs,4,async function(v){try{var a=await lyFictionRegion(v.q,v.r);good++;return a;}catch(e){return [];}});
  var raw=parts.reduce(function(a,b){return a.concat(b);},[]);
  var previous=old&&old.items?old.items:((ly150Get("fiction:catalog:v152")||ly150Get("catalog-v150")||{}).items||[]);
  // Merge the last successful catalog when a region or query fails, instead of losing an entire shelf.
  if(good<specs.length||!raw.length)raw=raw.concat(previous);
  var a=ly152Group(raw).filter(function(x){return x.lyCategory&&x.lyCategory!=="story";});
  if(a.length){ly152Write(key,{at:Date.now(),items:a});return a;}
  if(previous.length)return previous;throw new Error("小说音源暂不可用，请稍后刷新");
 })();try{return await LY152_CATALOG_TASK;}finally{LY152_CATALOG_TASK=null;}
}
function ly152Display(x){
 var item=Object.assign({},x),title=lyStr(item.title),m=/[《〈「『]([^》〉」』]{2,70})[》〉」』]/.exec(title);
 if(m&&/有声|有聲|免费|免費|完结|完結|全本|多人|小说|小說/.test(title.replace(m[0],"")))item.title=m[1];
 var tags=[];
 if(/完结|完結|全本/.test(title))tags.push("标注完结");
 else if(/连载|連載/.test(title))tags.push("标注连载");
 if(/多人|多播/.test(title))tags.push("标注多人演播");
 if(tags.length)item.subtitle=[item.subtitle,tags.join(" · ")].filter(Boolean).join(" · ");
 return item;
}
async function ly152Shelf(k,p){var a=await ly152Catalog(),page=lyPage(p);return a.filter(function(x){return x.lyCategory===k;}).slice((page-1)*40,page*40).map(ly152Display);}
async function loadLongFictionV152(p){return ly152Shelf("longfiction",p);}
async function loadCultivationV152(p){return ly152Shelf("cultivation",p);}
async function loadUrbanV152(p){return ly152Shelf("urban",p);}
async function loadStoryV152(p){
 var page=lyPage(p),key="story:list:v152:"+page,old=ly152Read(key),rows=[];
 var tasks=[loadStoryV150(p)];
 if(page===1){
  tasks.push(lyPodSearch("評書"),lyPodSearch("說書"),lyPodSearch("歷史故事"),lyPodSearch("民間故事"));
  // Reuse the working v1.5.1 classical recordings as a floor, not a ceiling.
  rows=LY151_CLASSICS.novels.map(ly151Classic);
 }
 var parts=await Promise.allSettled(tasks);
 parts.forEach(function(x){if(x.status==="fulfilled")rows=rows.concat(x.value);});
 if(old&&old.items&&rows.length<old.items.length)rows=rows.concat(old.items);
 var a=ly152Group(rows).map(ly152Display);
 if(a.length)ly152Write(key,{at:Date.now(),items:a});return a;
}
function lyRSS(xml,id,cover){
 var rows=lyRSSBefore152(xml,id,cover),seen=Object.create(null);
 // Same audio enclosure can appear under different GUIDs; preserve URL query strings.
 return rows.filter(function(t){var u=lyStr(t.videoUrl);if(!u||seen[u])return false;seen[u]=true;return true;});
}
async function lyDetailV152(link){
 // Validate that a returned recording actually has public playable enclosures or audio files.
 var item=await lyDetailV14(link),tracks=lyArray(item.tracks).length?lyArray(item.tracks):lyArray(item.episodeItems);
 tracks=tracks.filter(function(t){return !!lyUrl(t.videoUrl);});
 if(!tracks.length)throw new Error("此节目未提供公开可播放音频");
 if(/^ly:(?:ia|lv):/.test(lyStr(link)))ly152WorldItem(item);
 tracks=tracks.map(function(t,i){t.episode=i+1;return ly152Cover(t,item.coverUrl||item.posterPath);});
 item.tracks=tracks;item.episodeItems=tracks;
 item.subtitle=[item.subtitle,tracks.length+"个公开章节"].filter(Boolean).join(" · ");
 return item;
}
async function lySearchV152(p){
 var q=lyStr(p&&p.keyword).trim();if(!q)return [];
 var tasks=[lySearchBefore152(p),lyArchiveSearch("creator:"+lyQueryPhrase(q)+" OR title:"+lyQueryPhrase(q),1,"downloads desc"),lyLib({author:q,limit:"20"}).then(function(a){return a.filter(function(b){return b.id&&b.title;}).map(lyBook);})];
 var rows=await lyMerge(tasks,140);
 return ly152Group(rows).map(ly152Display).slice(0,100);
}

/* 1.5.3: retain alternate recordings; optional generated public catalog; no fixed-list restriction. */
var LY153_INDEX_URL="https://raw.githubusercontent.com/MaddestAlistar/LiangYou-ResourceHub/main/rex-modules/catalog/audiobook-index.json";
var LY153_VALID=/^ly:(?:lv|pod):\d+$|^ly:ia:[A-Za-z0-9][A-Za-z0-9_.-]{0,199}$/;
function ly153Item(x){return x&&LY153_VALID.test(lyStr(x.id))&&lyStr(x.title).length>0;}
function ly153Format(x){
 var item=ly152Display(x),alt=lyArray(x.lyAlternates).filter(ly153Item).filter(function(v){return v.id!==x.id;}).slice(0,5);
 if(alt.length&&LY153_VALID.test(x.id)){
  item.link="ly:multi:"+encodeURIComponent(JSON.stringify([x.id].concat(alt.map(function(v){return v.id;}))));
  item.subtitle=[item.subtitle,(alt.length+1)+"个演播版本"].filter(Boolean).join(" · ");
 }
 return item;
}
var LY153_INDEX_TASK=null;
async function ly153Index(){
 var key="generated:index:v153",old=ly152Read(key);
 if(old&&old.data&&Date.now()-old.at<3600000)return old.data;
 if(LY153_INDEX_TASK)return LY153_INDEX_TASK;
 LY153_INDEX_TASK=(async function(){try{
  var d=await lyGet(LY153_INDEX_URL);
  if(d.schema!==1||!Number.isFinite(d.generatedAt)||Date.now()-d.generatedAt>604800000||!Array.isArray(d.fiction))throw new Error("目录尚未就绪");
  var clean=d.fiction.filter(ly153Item);
  if(!["longfiction","cultivation","urban"].every(function(k){return clean.some(function(x){return x.lyCategory===k;});}))throw new Error("目录不完整");
  d.fiction=clean;d.story=lyArray(d.story).filter(ly153Item);
  ly152Write(key,{at:Date.now(),data:d});return d;
 }catch(e){return old&&old.data&&Date.now()-old.data.generatedAt<604800000?old.data:null;}})();
 try{return await LY153_INDEX_TASK;}finally{LY153_INDEX_TASK=null;}
}
async function ly153Catalog(){
 var index=await ly153Index();
 if(index){
  var local=ly152Read("fiction:catalog:v153")||ly152Read("fiction:catalog:v152");
  // Keep a larger previously working catalog rather than replacing it with a thin remote snapshot.
  if(!local||!local.items||index.fiction.length>=local.items.length*.75)return index.fiction;
  return ly152Group(index.fiction.concat(local.items)).filter(function(x){return x.lyCategory&&x.lyCategory!=="story";});
 }
 return ly152Catalog();
}
async function ly153Shelf(k,p){var a=await ly153Catalog(),page=lyPage(p);return a.filter(function(x){return x.lyCategory===k;}).slice((page-1)*40,page*40).map(ly153Format);}
async function loadLongFictionV153(p){return ly153Shelf("longfiction",p);}
async function loadCultivationV153(p){return ly153Shelf("cultivation",p);}
async function loadUrbanV153(p){return ly153Shelf("urban",p);}
async function loadStoryV153(p){
 var page=lyPage(p),index=await ly153Index(),rows=[];
 if(index&&index.story.length>=12){
  rows=index.story.slice((page-1)*50,page*50);
  if(rows.length)return rows.map(ly153Format);
 }
 return (await loadStoryV152(p)).map(ly153Format);
}
async function loadWorldV153(p){return loadWorldV152(p);}
function ly153Health(id,ok,count){
 try{ly152Write("health:v153:"+id,{at:Date.now(),ok:ok,count:count||0});}catch(e){}
}
function ly153SortSources(ids){
 return ids.map(function(id,i){var h=ly152Read("health:v153:"+id),score=h&&Date.now()-h.at<86400000?(h.ok?10:-10):0;return {id:id,i:i,score:score};}).sort(function(a,b){return b.score-a.score||a.i-b.i;}).map(function(x){return x.id;});
}
async function ly153TryDetail(id){
 try{var x=await lyDetailV152(id);ly153Health(id,true,lyArray(x.tracks).length);return x;}
 catch(e){ly153Health(id,false,0);throw e;}
}
async function loadDetail(link){
 var raw=lyStr(link);
 if(raw.indexOf("ly:multi:")!==0)return ly153TryDetail(raw);
 var ids;try{ids=JSON.parse(decodeURIComponent(raw.slice(9)));}catch(e){throw new Error("无效的多音源链接");}
 ids=Array.isArray(ids)?Array.from(new Set(ids.filter(function(id){return typeof id==="string"&&LY153_VALID.test(id);}))).slice(0,6):[];
 if(!ids.length)throw new Error("没有有效的演播版本");
 var ordered=ly153SortSources(ids),item=null,chosen="";
 for(var i=0;i<ordered.length;i++){try{item=await ly153TryDetail(ordered[i]);chosen=ordered[i];break;}catch(e){}}
 if(!item)throw new Error("这些演播版本暂未取得公开可播放章节");
 item.relatedItems=ids.filter(function(id){return id!==chosen;}).map(function(id,i){
  return {id:id,link:id,type:"url",mediaType:"album",title:"其他演播版本 "+(i+1),subtitle:"独立版本 · 不混合章节",coverRatio:1,posterPath:item.posterPath,coverUrl:item.coverUrl};
 }).concat(lyArray(item.relatedItems));
 item.subtitle=[item.subtitle,"共"+ids.length+"个演播版本"].filter(Boolean).join(" · ");
 return item;
}
var LY153_ALIASES=[
 ["凡人修仙传","凡人修仙傳"],["斗破苍穹","鬥破蒼穹"],["斗罗大陆","鬥羅大陸"],
 ["鬼吹灯","鬼吹燈"],["盗墓笔记","盜墓筆記"],["三国演义","三國演義"],
 ["水浒传","水滸傳"],["红楼梦","紅樓夢"],["西游记","西遊記"],
 ["傲慢与偏见","Pride and Prejudice"],["简爱","Jane Eyre"],["福尔摩斯","Sherlock Holmes"]
];
async function search(p){
 var q=lyStr(p&&p.keyword).trim();if(!q)return [];
 var alias=LY153_ALIASES.find(function(a){return a.some(function(x){return ly152Work(x)===ly152Work(q);});});
 var index=await ly153Index(),local=index?index.fiction.concat(index.story).filter(function(x){return ly152Work(x.title).indexOf(ly152Work(q))>=0||lyStr(x.subtitle).indexOf(q)>=0||lyStr(x.lyAuthor).indexOf(q)>=0;}):[];
 var tasks=[lySearchV152(p)];
 if(alias){var other=alias.find(function(x){return x!==q;});if(other)tasks.push(lySearchV152({keyword:other}));}
 var parts=await Promise.allSettled(tasks);parts.forEach(function(x){if(x.status==="fulfilled")local=local.concat(x.value);});
 if(!local.length&&parts.every(function(x){return x.status==="rejected";}))throw new Error("公开音源暂时无法搜索");
 return ly152Group(local).map(ly153Format).slice(0,100);
}
