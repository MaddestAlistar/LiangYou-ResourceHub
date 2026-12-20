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
  "飞喵 Next": "feimiao next",
  "飞喵": "feimiao",
  "驭龍": "yulong",
  "麦当劳MDL": "maidanglaomdl",
  "黑猫影视": "heimaoyingshi",
  "龟仙屋": "guixianwu"
};
const latin=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
const chinese=new Intl.Collator('zh-CN-u-co-pinyin',{numeric:true,sensitivity:'base'});
const clean=value=>String(value||'').normalize('NFKC').replace(/^[^\p{L}\p{N}]+/u,'').toLowerCase();
export function nameKey(name){
 const text=clean(name),known=Object.hasOwn(pinyinNames,name)?pinyinNames[name]:null;
 if(known)return clean(known);
 if(/^[a-z0-9]/.test(text))return text;
 // New Chinese submissions get the correct initial bucket before a reviewed full key is added.
 const initials='ABCDEFGHJKLMNOPQRSTWXYZ',seeds='阿八擦搭蛾发噶哈击喀垃妈拿哦啪期然撒塌挖昔压匝';
 let initial='z';for(let i=0;i<seeds.length;i++){if(chinese.compare(text[0]||'',seeds[i])<0)break;initial=initials[i].toLowerCase()}
 return initial+text;
}
// Group similar brands/editions for display only; this never merges their data.
const familyGroups=[
  [
    "alpha",
    [
      "AlphaTV",
      "AIpha-Pro",
      "Alpha-Pro",
      "Omega"
    ]
  ],
  [
    "aytplus",
    [
      "Ayt Plus",
      "Ayt Plus公益"
    ]
  ],
  [
    "cherry",
    [
      "Cherry",
      "Cherr"
    ]
  ],
  [
    "chenyu",
    [
      "宸宇",
      "宸宇公益服"
    ]
  ],
  [
    "daxigua",
    [
      "大大大西瓜"
    ]
  ],
  [
    "echo",
    [
      "EchoFlix-回声",
      "EchoFIix-回声",
      "Echo-Pro",
      "Echo-Super"
    ]
  ],
  [
    "etflix",
    [
      "ETFLIX",
      "ETFLIX-公益",
      "ETFLIX 公费服"
    ]
  ],
  [
    "feiyue",
    [
      "【飞跃】彩虹",
      "飞跃彩虹",
      "【飞跃】吹大牛",
      "飞跃游骑兵🔞",
      "游骑兵"
    ]
  ],
  [
    "fiti",
    [
      "Fiti Pro CDN",
      "Fiti Pro 海外"
    ]
  ],
  [
    "guai",
    [
      "GUAI",
      "Guaiembypro",
      "GUAI Pro",
      "GUAI Pron🔞"
    ]
  ],
  [
    "guangying",
    [
      "光影",
      "光影Ultra"
    ]
  ],
  [
    "handou",
    [
      "憨豆",
      "憨豆emby普通服"
    ]
  ],
  [
    "hohai",
    [
      "HOHAI 公益",
      "HOHAI 公费"
    ]
  ],
  [
    "iris",
    [
      "鸢尾 Iris",
      "鸢尾",
      "Iris"
    ]
  ],
  [
    "jianshouqing",
    [
      "见手青",
      "见手青Emby公益服"
    ]
  ],
  [
    "lily",
    [
      "Lily",
      "lily公益服",
      "lily公费服"
    ]
  ],
  [
    "linjing",
    [
      "临境 Liminal",
      "临境Liminal EA",
      "临境 Liminal 302"
    ]
  ],
  [
    "luxrealm",
    [
      "享境 Luxrealm",
      "享境Luxrealm EA"
    ]
  ],
  [
    "maidanglao",
    [
      "麦当劳公益",
      "麦当劳公费"
    ]
  ],
  [
    "maowo",
    [
      "猫窝",
      "猫窝影音公益服",
      "猫窝影音pro"
    ]
  ],
  [
    "mogu",
    [
      "蘑菇Pro",
      "蘑菇UItra",
      "蘑菇Ultra",
      "蘑菇海外"
    ]
  ],
  [
    "moli",
    [
      "茉莉",
      "茉莉花"
    ]
  ],
  [
    "msky",
    [
      "Msky影院",
      "MSYK影库-公益服",
      "Msky影库-公费服"
    ]
  ],
  [
    "nanflix",
    [
      "Nanflix Plus",
      "Nanflix Plus天南"
    ]
  ],
  [
    "nebula",
    [
      "Nebula星云",
      "Nebula-星云",
      "星烁",
      "Starsho-星烁",
      "Starharn-星瀚"
    ]
  ],
  [
    "panda",
    [
      "Panda TV",
      "Panda熊猫",
      "panda cine"
    ]
  ],
  [
    "pili",
    [
      "PiliPili",
      "pilpil"
    ]
  ],
  [
    "raise",
    [
      "Raisemby-众映",
      "Raise 115"
    ]
  ],
  [
    "saturday",
    [
      "SaturDay.Lite",
      "SaturDay.Lite+",
      "SaturDay.Next",
      "SaturDay.Premium",
      "SaturDay.Xperience"
    ]
  ],
  [
    "shunying",
    [
      "瞬影",
      "瞬影Pro",
      "瞬影VIP"
    ]
  ],
  [
    "sntp",
    [
      "守候影院",
      "守候影院 Premium",
      "SNTP Premium",
      "SNTP Lite v5",
      "SNTP Standard"
    ]
  ],
  [
    "wenjian",
    [
      "稳健",
      "稳健115"
    ]
  ],
  [
    "xingmu",
    [
      "星幕·NOVA",
      "NookReel｜星幕",
      "星幕社区"
    ]
  ],
  [
    "youno",
    [
      "youno公益",
      "Youno 公费（历史档）",
      "Youno Air",
      "Youno Plus",
      "Youno Pro"
    ]
  ],
  [
    "yunhai",
    [
      "云海",
      "云海🔞"
    ]
  ],
  [
    "zhongdianzhan",
    [
      "终点站",
      "终点站Terminus",
      "Terminus+"
    ]
  ],
  [
    "zox",
    [
      "Zox",
      "ZOX公益服"
    ]
  ],
  [
    "1111",
    [
      "垃圾影视1111",
      "1111 高码服",
      "1111"
    ]
  ],
  [
    "69",
    [
      "69基础服",
      "69硬盘服"
    ]
  ]
];
const familyKey=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[\s._·-]+/g,'');
const families=new Map(familyGroups.flatMap(([group,names])=>names.map((name,order)=>[familyKey(name),{group,order}])));
function sortKey(item){
 const match=families.get(familyKey(item.name));
 return match?{group:match.group,order:match.order}: {group:nameKey(item.name),order:0};
}
export function compareWikiNames(a,b){
 const x=sortKey(a),y=sortKey(b);
 const rank=s=>/^[a-z]/.test(s)?0:/^\d/.test(s)?1:2;
 return rank(x.group)-rank(y.group)||latin.compare(x.group,y.group)||x.order-y.order||latin.compare(nameKey(a.name),nameKey(b.name))||chinese.compare(a.name,b.name);
}
