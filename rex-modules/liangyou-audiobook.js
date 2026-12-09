/* 良友有声书 V1.2.0 — 独立实现，未使用或解密第三方 Rex 模块。
 * 音源：LibriVox 公共领域录音、Apple Podcasts 索引及发布者公开 RSS。
 * 不提供付费内容解锁。请遵守音源条款及所在地版权规定。
 * Rex 模块文档：https://modules.rexnow.app/guide/
 */
var WidgetMetadata = {
  id: "com.liangyou.audiobook", title: "良友有声书", version: "1.2.0",
  requiredVersion: "0.0.7", contentType: "audiobook", continuousPlay: true,
  author: "良友科技", icon: "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-ResourceHub/main/rex-modules/liangyou-audiobook-v12.png", iconUrl: "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-ResourceHub/main/rex-modules/liangyou-audiobook-v12.png", site: "https://maddestalistar.github.io/LiangYou-ResourceHub/", description: "中文经典、公共领域录音与公开播客；多源搜索、分章播放。",
  detailCacheDuration: 900,
  modules: [
    {id:"selected",title:"良友听书精选",functionName:"loadSelected",cacheDuration:86400,params:[]},
    {id:"novels",title:"良友经典小说",functionName:"loadNovels",cacheDuration:86400,params:[]},
    {id:"culture",title:"良友国学历史",functionName:"loadCulture",cacheDuration:86400,params:[]},
    {id:"literature",title:"良友文学诗词",functionName:"loadLiterature",cacheDuration:86400,params:[]},
    {id:"children",title:"良友儿童故事",functionName:"loadChildren",cacheDuration:3600,params:[]},
    {id:"story",title:"良友故事与评书",functionName:"loadStory",cacheDuration:3600,params:[]},
    {id:"history",title:"良友历史人文",functionName:"loadHistory",cacheDuration:3600,params:[]},
    {id:"podcasts",title:"良友公开播客",functionName:"loadPodcasts",cacheDuration:3600,params:[{name:"topic",title:"良友节目分类",type:"enumeration",enumOptions:[{title:"有声书",value:"有声书"},{title:"故事",value:"故事"},{title:"历史",value:"历史"},{title:"科普",value:"科普"},{title:"睡前故事",value:"睡前故事"},{title:"文学",value:"文学"}]}]},
    {id:"world",title:"良友世界名著",functionName:"loadWorld",cacheDuration:21600,params:[{name:"page",title:"页码",type:"page"}]},
    {"id":"chinese","title":"良友中文听书库","functionName":"loadChineseArchive","cacheDuration":21600,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"archive","title":"良友公共音频馆","functionName":"loadArchiveLibrary","cacheDuration":21600,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"detective","title":"良友悬疑推理","functionName":"loadDetective","cacheDuration":3600,"params":[]},
    {"id":"martial","title":"良友武侠江湖","functionName":"loadMartial","cacheDuration":3600,"params":[]},
    {"id":"drama","title":"良友广播剧场","functionName":"loadDrama","cacheDuration":3600,"params":[]},
    {"id":"bedtime","title":"良友睡前故事","functionName":"loadBedtime","cacheDuration":3600,"params":[]},
    {"id":"science","title":"良友科普百科","functionName":"loadScience","cacheDuration":3600,"params":[]},
    {"id":"business","title":"良友商业与成长","functionName":"loadBusiness","cacheDuration":3600,"params":[]},
    {"id":"english","title":"良友英语原声","functionName":"loadEnglish","cacheDuration":21600,"params":[{"name":"page","title":"页码","type":"page"}]},
    {"id":"newbooks","title":"良友新书上架","functionName":"loadNewBooks","cacheDuration":21600,"params":[{"name":"page","title":"页码","type":"page"}]},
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
async function lyGet(url,params){var r=await Widget.http.get(url,{params:params||{},headers:{Accept:"application/json"}});var d=r.data;if(typeof d==="string")d=JSON.parse(d);return d||{};}
async function lyLib(params){try{var r=await lyGet(LY_API,Object.assign({format:"json",coverart:"1"},params));return lyArray(r.books);}catch(e){if(/HTTP 404/.test(lyStr(e.message)))return [];throw e;}}
function lyBook(b){var k=lyKnown(b.id);var a=lyArray(b.authors).map(function(x){return [x.first_name,x.last_name].filter(Boolean).join(" ");}).join("、");var item={id:"ly:lv:"+b.id,type:"url",mediaType:"album",link:"ly:lv:"+b.id,title:k?k[1]:lyText(b.title),subtitle:[k?k[2]:a,b.num_sections?b.num_sections+"章":"",b.language].filter(Boolean).join(" · "),coverRatio:1,description:lyText(b.description)};var cover=lyUrl(b.coverart_jpg)||lyUrl(b.coverart_thumbnail);if(cover){item.posterPath=cover;item.coverUrl=cover;}return item;}
function lyLocal(k){return lyBook({id:k[0],title:k[1],language:"中文"});}
async function lyCurated(rows){return Promise.all(rows.map(async function(k){try{var c=Widget.storage.get("coverbook:"+k[0]);if(c&&c.at&&Date.now()-c.at<86400000&&c.item)return c.item;}catch(e){}try{var a=await lyLib({id:String(k[0])});if(a.length){var item=lyBook(a[0]);try{Widget.storage.set("coverbook:"+k[0],{at:Date.now(),item:item});}catch(e){}return item;}}catch(e){console.warn("LibriVox 封面暂不可用",k[0]);}return lyLocal(k);}));}
async function loadSelected(){return lyCurated([LY_BOOKS[0],LY_BOOKS[1],LY_BOOKS[2],LY_BOOKS[3],LY_BOOKS[7],LY_BOOKS[8]]);}
async function loadNovels(){return lyCurated(LY_BOOKS.filter(function(b){return b[3]==="novel";}));}
async function loadCulture(){return lyCurated(LY_BOOKS.filter(function(b){return b[3]==="culture";}));}
async function loadLiterature(){return lyCurated(LY_BOOKS.filter(function(b){return b[3]==="literature";}));}
async function loadWorld(p){var books=await lyLib({limit:"24",offset:String((lyPage(p)-1)*24),sort_order:"desc"});return books.filter(function(b){return b.id&&b.title;}).map(lyBook);}
function lyPodcast(p){var id=lyStr(p.collectionId||p.trackId);var cover=lyUrl(p.artworkUrl600)||lyUrl(p.artworkUrl100);var item={id:"ly:pod:"+id,type:"url",mediaType:"album",link:"ly:pod:"+id,title:lyText(p.collectionName||p.trackName),subtitle:[p.artistName,p.primaryGenreName].filter(Boolean).join(" · "),coverRatio:1};if(cover){item.posterPath=cover;item.coverUrl=cover;}return item;}
async function lyOriginalPodSearch(q){var data=await lyGet("https://itunes.apple.com/search",{term:q,media:"podcast",entity:"podcast",country:"TW",limit:"40",explicit:"No"});return lyUnique(lyArray(data.results).filter(function(p){return /^\d+$/.test(lyStr(p.collectionId||p.trackId))&&lyUrl(p.feedUrl)&&p.collectionExplicitness!=="explicit"&&p.trackExplicitness!=="explicit"&&(p.collectionName||p.trackName);}).map(lyPodcast));}
async function loadChildren(){return lyPodSearch("兒童故事");}
async function loadStory(){return lyPodSearch("評書 故事");}
async function loadHistory(){return lyPodSearch("歷史");}
async function loadPodcasts(p){return lyPodSearch(lyStr(p&&p.topic)||"有聲書");}
async function lyOriginalSearch(p){var q=lyStr(p&&p.keyword).trim();if(!q)return [];var n=q.toLowerCase();var local=LY_BOOKS.filter(function(k){return (k[1]+" "+k[2]+" "+k[4]).toLowerCase().indexOf(n)>=0;});var results=await Promise.allSettled([lyCurated(local),lyLib({title:q,limit:"30"}),lyPodSearch(q)]);var data=[];if(results[0].status==="fulfilled")data=data.concat(results[0].value);if(results[1].status==="fulfilled")data=data.concat(results[1].value.filter(function(b){return b.id&&b.title;}).map(lyBook));if(results[2].status==="fulfilled")data=data.concat(results[2].value);if(!data.length&&results[1].status==="rejected"&&results[2].status==="rejected")throw new Error("公开音源暂时无法连接，请稍后重试");return lyUnique(data);}
function lyTag(xml,tag){var name=tag.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");var m=new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)<\\/"+name+"\\s*>","i").exec(xml);return m?m[1]:"";}
function lyAttribute(tag,name){var m=new RegExp("(?:^|\\s)"+name+"\\s*=\\s*([\"'])([\\s\\S]*?)\\1","i").exec(tag);return m?lyAttr(m[2]):"";}
function lyTrack(id,title,url,duration,index,cover){var t={id:id,type:"url",mediaType:"song",title:title||"第 "+index+" 章",episode:index,videoUrl:url,playerType:"system"};if(duration>0)t.duration=duration;if(cover){t.posterPath=cover;t.coverUrl=cover;}return t;}
function lyRSS(xml,id,cover){var nodes=lyStr(xml).match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item\s*>/gi)||[];var tracks=[];nodes.forEach(function(node){var tags=node.match(/<enclosure\b[^>]*>/gi)||[];var url="";for(var i=0;i<tags.length;i++){var u=lyUrl(lyAttribute(tags[i],"url")),typ=lyAttribute(tags[i],"type");if(u&&(/^audio\//i.test(typ)||(!typ&&/\.(mp3|m4a|aac|ogg|wav|flac)(?:[?#]|$)/i.test(u))||(/^application\/octet-stream$/i.test(typ)&&/\.(mp3|m4a|aac|ogg|wav|flac)(?:[?#]|$)/i.test(u)))){url=u;break;}}if(!url)return;var guid=lyText(lyTag(node,"guid"))||url;var t=lyTrack(id+":"+lyHash(guid),lyText(lyTag(node,"title")),url,lyDuration(lyText(lyTag(node,"itunes:duration"))),tracks.length+1,cover);tracks.push(t);});return lyUnique(tracks);}
async function lyBookDetail(id){var books=await lyLib({id:id,extended:"1"});if(!books.length)throw new Error("未找到该有声书");var b=books[0];var item=lyBook(b),cover=item.coverUrl;var sections=lyArray(b.sections).slice().sort(function(a,b){return Number(a.section_number)-Number(b.section_number);});var tracks=sections.filter(function(s){return lyUrl(s.listen_url);}).map(function(s,i){return lyTrack(item.id+":"+(s.id||s.section_number||i+1),lyText(s.title),lyUrl(s.listen_url),lyDuration(s.playtime),i+1,cover);});if(!tracks.length&&lyUrl(b.url_rss)){var r=await Widget.http.request({url:b.url_rss,method:"GET",decodable:false});tracks=lyRSS(r.data,item.id,cover);}if(!tracks.length)throw new Error("该有声书暂无公开可播放章节");item.tracks=tracks;item.episodeItems=tracks;return item;}
async function lyPodcastDetail(id){var p=await lyLookupPodcast(id);if(!p)throw new Error("未找到该节目的公开 RSS");var item=lyPodcast(p);var response=await Widget.http.request({url:lyUrl(p.feedUrl),method:"GET",headers:{Accept:"application/rss+xml, application/xml, text/xml, */*"},decodable:false,timeout:20});var xml=lyStr(response.data);var tracks=lyRSS(xml,item.id,item.coverUrl);if(/<itunes:type\b[^>]*>\s*serial\s*<\/itunes:type>/i.test(xml))tracks.reverse();tracks=tracks.map(function(t,i){t.episode=i+1;return t;});if(!tracks.length)throw new Error("节目未提供公开音频，或 RSS 暂不可用");var channel=lyTag(xml,"channel").split(/<item\b/i)[0];item.description=lyText(lyTag(channel,"description")||lyTag(channel,"itunes:summary"));item.tracks=tracks;item.episodeItems=tracks;return item;}
async function lyOriginalDetail(link){var m=/^ly:(lv|pod):(\d+)$/.exec(lyStr(link));if(!m)throw new Error("无法识别良友有声书详情链接");return m[1]==="lv"?lyBookDetail(m[2]):lyPodcastDetail(m[2]);}

/* 1.1: archive.org public-domain and CC0 audio; public podcast discovery. */
var LY_ARCHIVE_SCOPE='mediatype:audio AND (collection:librivoxaudio OR (collection:audio_bookspoetry AND (licenseurl:"http://creativecommons.org/publicdomain/zero/1.0/" OR licenseurl:"https://creativecommons.org/publicdomain/zero/1.0/" OR licenseurl:"http://creativecommons.org/publicdomain/mark/1.0/" OR licenseurl:"https://creativecommons.org/publicdomain/mark/1.0/")))';
var LY_CHINESE='language:(Chinese OR Mandarin OR Cantonese OR chi OR zho OR cmn OR yue OR zh)';
function lyScalar(x){return Array.isArray(x)?x.join("、"):lyStr(x);}
function lyArchiveId(x){return /^[A-Za-z0-9][A-Za-z0-9_.-]{0,199}$/.test(lyStr(x));}
function lyArchiveItem(m){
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
async function search(p){var q=lyStr(p&&p.keyword).trim();if(!q)return [];return lyMerge([lyOriginalSearch(p),lyArchiveSearch("title:"+lyQueryPhrase(q)+" OR creator:"+lyQueryPhrase(q),1,"downloads desc")],100);}
async function loadDetail(link){var s=lyStr(link);return s.indexOf("ly:ia:")===0?lyArchiveDetail(s.slice(6)):lyOriginalDetail(s);}

/* 1.2: separate book genres, publisher RSS discovery and fresh releases. */
async function lyGenre(genre,p){
  var b=await lyLib({genre:genre,limit:"24",offset:String((lyPage(p)-1)*24),sort_order:"desc"});
  return b.filter(function(x){return x.id&&x.title;}).map(lyBook);
}
async function loadNewBooks(p){return lyMerge([lyArchiveSearch(LY_CHINESE,lyPage(p),"publicdate desc"),loadWorld(p)],48);}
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
