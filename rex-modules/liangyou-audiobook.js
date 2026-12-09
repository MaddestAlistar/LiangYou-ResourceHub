/* 良友有声书 V1.0.0 — 独立实现，未使用或解密第三方 Rex 模块。
 * 音源：LibriVox 公共领域录音、Apple Podcasts 索引及发布者公开 RSS。
 * 不提供付费内容解锁。请遵守音源条款及所在地版权规定。
 * Rex 模块文档：https://modules.rexnow.app/guide/
 */
var WidgetMetadata = {
  id: "com.liangyou.audiobook", title: "良友有声书", version: "1.0.0",
  requiredVersion: "0.0.7", contentType: "audiobook", continuousPlay: true,
  author: "良友科技", description: "中文经典有声书、公开故事播客及音频节目搜索。",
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
    {id:"world",title:"良友世界名著",functionName:"loadWorld",cacheDuration:21600,params:[{name:"page",title:"页码",type:"page"}]}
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
async function lyPodSearch(q){var data=await lyGet("https://itunes.apple.com/search",{term:q,media:"podcast",entity:"podcast",country:"TW",limit:"40",explicit:"No"});return lyUnique(lyArray(data.results).filter(function(p){return /^\d+$/.test(lyStr(p.collectionId||p.trackId))&&lyUrl(p.feedUrl)&&p.collectionExplicitness!=="explicit"&&p.trackExplicitness!=="explicit"&&(p.collectionName||p.trackName);}).map(lyPodcast));}
async function loadChildren(){return lyPodSearch("兒童故事");}
async function loadStory(){return lyPodSearch("評書 故事");}
async function loadHistory(){return lyPodSearch("歷史");}
async function loadPodcasts(p){return lyPodSearch(lyStr(p&&p.topic)||"有聲書");}
async function search(p){var q=lyStr(p&&p.keyword).trim();if(!q)return [];var n=q.toLowerCase();var local=LY_BOOKS.filter(function(k){return (k[1]+" "+k[2]+" "+k[4]).toLowerCase().indexOf(n)>=0;});var results=await Promise.allSettled([lyCurated(local),lyLib({title:q,limit:"30"}),lyPodSearch(q)]);var data=[];if(results[0].status==="fulfilled")data=data.concat(results[0].value);if(results[1].status==="fulfilled")data=data.concat(results[1].value.filter(function(b){return b.id&&b.title;}).map(lyBook));if(results[2].status==="fulfilled")data=data.concat(results[2].value);if(!data.length&&results[1].status==="rejected"&&results[2].status==="rejected")throw new Error("公开音源暂时无法连接，请稍后重试");return lyUnique(data);}
function lyTag(xml,tag){var name=tag.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");var m=new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)<\\/"+name+"\\s*>","i").exec(xml);return m?m[1]:"";}
function lyAttribute(tag,name){var m=new RegExp("(?:^|\\s)"+name+"\\s*=\\s*([\"'])([\\s\\S]*?)\\1","i").exec(tag);return m?lyAttr(m[2]):"";}
function lyTrack(id,title,url,duration,index,cover){var t={id:id,type:"url",mediaType:"song",title:title||"第 "+index+" 章",episode:index,videoUrl:url,playerType:"system"};if(duration>0)t.duration=duration;if(cover){t.posterPath=cover;t.coverUrl=cover;}return t;}
function lyRSS(xml,id,cover){var nodes=lyStr(xml).match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item\s*>/gi)||[];var tracks=[];nodes.forEach(function(node){var tags=node.match(/<enclosure\b[^>]*>/gi)||[];var url="";for(var i=0;i<tags.length;i++){var u=lyUrl(lyAttribute(tags[i],"url")),typ=lyAttribute(tags[i],"type");if(u&&(/^audio\//i.test(typ)||(!typ&&/\.(mp3|m4a|aac|ogg|wav|flac)(?:[?#]|$)/i.test(u))||(/^application\/octet-stream$/i.test(typ)&&/\.(mp3|m4a|aac|ogg|wav|flac)(?:[?#]|$)/i.test(u)))){url=u;break;}}if(!url)return;var guid=lyText(lyTag(node,"guid"))||url;var t=lyTrack(id+":"+lyHash(guid),lyText(lyTag(node,"title")),url,lyDuration(lyText(lyTag(node,"itunes:duration"))),tracks.length+1,cover);tracks.push(t);});return lyUnique(tracks);}
async function lyBookDetail(id){var books=await lyLib({id:id,extended:"1"});if(!books.length)throw new Error("未找到该有声书");var b=books[0];var item=lyBook(b),cover=item.coverUrl;var sections=lyArray(b.sections).slice().sort(function(a,b){return Number(a.section_number)-Number(b.section_number);});var tracks=sections.filter(function(s){return lyUrl(s.listen_url);}).map(function(s,i){return lyTrack(item.id+":"+(s.id||s.section_number||i+1),lyText(s.title),lyUrl(s.listen_url),lyDuration(s.playtime),i+1,cover);});if(!tracks.length&&lyUrl(b.url_rss)){var r=await Widget.http.request({url:b.url_rss,method:"GET",decodable:false});tracks=lyRSS(r.data,item.id,cover);}if(!tracks.length)throw new Error("该有声书暂无公开可播放章节");item.tracks=tracks;item.episodeItems=tracks;return item;}
async function lyPodcastDetail(id){var data=await lyGet("https://itunes.apple.com/lookup",{id:id,country:"TW",entity:"podcast"});var p=lyArray(data.results).find(function(x){return String(x.collectionId||x.trackId)===id&&lyUrl(x.feedUrl);});if(!p)throw new Error("未找到该节目的公开 RSS");var item=lyPodcast(p);var response=await Widget.http.request({url:lyUrl(p.feedUrl),method:"GET",headers:{Accept:"application/rss+xml, application/xml, text/xml, */*"},decodable:false,timeout:20});var xml=lyStr(response.data);var tracks=lyRSS(xml,item.id,item.coverUrl);if(/<itunes:type\b[^>]*>\s*serial\s*<\/itunes:type>/i.test(xml))tracks.reverse();tracks=tracks.map(function(t,i){t.episode=i+1;return t;});if(!tracks.length)throw new Error("节目未提供公开音频，或 RSS 暂不可用");var channel=lyTag(xml,"channel").split(/<item\b/i)[0];item.description=lyText(lyTag(channel,"description")||lyTag(channel,"itunes:summary"));item.tracks=tracks;item.episodeItems=tracks;return item;}
async function loadDetail(link){var m=/^ly:(lv|pod):(\d+)$/.exec(lyStr(link));if(!m)throw new Error("无法识别良友有声书详情链接");return m[1]==="lv"?lyBookDetail(m[2]):lyPodcastDetail(m[2]);}
