// Reviewed pinyin keys for the directory; original display names remain unchanged.
const pinyinNames={
  "69硬盘服": "69yingpanfu",
  "CC公益": "ccgongyi",
  "ETFLIX-公益": "etflix-gongyi",
  "EchoFlix-回声": "echoflix-huisheng",
  "HOHAI 公益": "hohai gongyi",
  "HOHAI 公费": "hohai gongfei",
  "MB闷豹": "mbmenbao",
  "MSYK影库-公益服": "msykyingku-gongyifu",
  "Msky影库-公费服": "mskyyingku-gongfeifu",
  "Nebula星云": "nebulaxingyun",
  "Odyssey-奥德赛": "odyssey-aodesai",
  "lily公益服": "lilygongyifu",
  "lily公费服": "lilygongfeifu",
  "youno公益": "younogongyi",
  "一点点": "yidiandian",
  "临境Liminal EA": "linjingliminal ea",
  "乐蛙": "lewa",
  "乐观": "leguan",
  "予初": "yuchu",
  "二次元emby": "erciyuanemby",
  "云海": "yunhai",
  "享境Luxrealm EA": "xiangjingluxrealm ea",
  "光影Ultra": "guangyingultra",
  "叶子硬盘服": "yeziyingpanfu",
  "哇哇叫": "wawajiao",
  "垃圾影视1111": "lajiyingshi1111",
  "夏天": "xiatian",
  "大西瓜🍉": "daxigua🍉",
  "宸宇": "chenyu",
  "宸宇公益服": "chenyugongyifu",
  "宸澄": "chencheng",
  "帝服": "difu",
  "影桥": "yingqiao",
  "悲伤小鸡": "beishangxiaoji",
  "折纸": "zhezhi",
  "拼好服": "pinhaofu",
  "拾光": "shiguang",
  "拾光Next": "shiguangnext",
  "星幕·NOVA": "xingmu·nova",
  "星影": "xingying",
  "星烁": "xingshuo",
  "月饼": "yuebing",
  "有趣的灵魂": "youqudelinghun",
  "桃子peach": "taozipeach",
  "梦蝶": "mengdie",
  "步兵营地": "bubingyingdi",
  "流光画廊": "liuguanghualang",
  "海豚emby": "haitunemby",
  "游骑兵": "youqibing",
  "湾湾115私服": "wanwan115sifu",
  "特卡影城": "tekayingcheng",
  "猫窝影音pro": "maowoyingyinpro",
  "略略略 emby": "lvelvelve emby",
  "百花剧院": "baihuajuyuan",
  "益禾堂": "yihetang",
  "盒马生鲜": "hemashengxian",
  "真营养快线": "zhenyingyangkuaixian",
  "瞬影": "shunying",
  "瞬影Pro": "shunyingpro",
  "稳健115": "wenjian115",
  "紫罗兰": "ziluolan",
  "纸片人": "zhipianren",
  "终点站": "zhongdianzhan",
  "结束バンドWeb": "jieshuバンドweb",
  "臻影": "zhenying",
  "花初": "huachu",
  "茉莉": "moli",
  "茶包影视": "chabaoyingshi",
  "茶百道": "chabaidao",
  "这只猫": "zhezhimao",
  "银河列车": "yinhelieche",
  "青柠🍋映画": "qingning🍋yinghua",
  "非越": "feiyue",
  "风月阁": "fengyuege",
  "飞了个喵": "feilegemiao",
  "驭龍": "yulong",
  "麦当劳MDL": "maidanglaomdl",
  "黑猫影视": "heimaoyingshi",
  "龟仙屋": "guixianwu"
};
const latin=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
const chinese=new Intl.Collator('zh-CN-u-co-pinyin',{numeric:true,sensitivity:'base'});
const clean=value=>String(value||'').normalize('NFKC').replace(/^[^\p{L}\p{N}]+/u,'').toLowerCase();
function nameKey(name){
 const text=clean(name),known=pinyinNames[name];
 if(known)return clean(known);
 if(/^[a-z0-9]/.test(text))return text;
 // New Chinese submissions get the correct initial bucket before a reviewed full key is added.
 const initials='ABCDEFGHJKLMNOPQRSTWXYZ',seeds='阿八擦搭蛾发噶哈击喀垃妈拿哦啪期然撒塌挖昔压匝';
 let initial='z';for(let i=0;i<seeds.length;i++){if(chinese.compare(text[0]||'',seeds[i])<0)break;initial=initials[i].toLowerCase()}
 return initial+text;
}
export function compareWikiNames(a,b){
 const x=nameKey(a.name),y=nameKey(b.name);
 const rank=s=>/^[a-z]/.test(s)?0:/^\d/.test(s)?1:2;
 return rank(x)-rank(y)||latin.compare(x,y)||chinese.compare(a.name,b.name);
}
