import {safeCorrectionAvatar} from './emby-wiki-overrides.mjs?v=20261220.avatarEdit1';
import avatarCache from './emby-wiki-avatar-cache.mjs';
// Reviewed name matches from LiangYou-Emby-Icons.json, 2026-11-28.
// Keep submitted covers first; unmatched editions retain their initials.
export const wikiIcons=[
  {
    "names": [
      "星幕·NOVA"
    ],
    "name": "xingmunova-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/xingmunova-emby.png"
  },
  {
    "names": [
      "Levilde Luminia"
    ],
    "name": "LevildeLuminia 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LevildeLuminia-01.png"
  },
  {
    "names": [
      "9527"
    ],
    "name": "9527 Cinema",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261028061847637-3c2f982d.jpg"
  },
  {
    "names": [
      "MICU"
    ],
    "name": "MICU 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MICU.png"
  },
  {
    "names": [
      "乐观"
    ],
    "name": "leguan｜乐观 02",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/leguan-02.jpg"
  },
  {
    "names": [
      "Meat emby"
    ],
    "name": "meat-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/meat-emby.png"
  },
  {
    "names": [
      "Cherry",
      "Cherr"
    ],
    "name": "Cherryemby",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/Cherryemby.png"
  },
  {
    "names": [
      "we"
    ],
    "name": "we-emby｜We Emby 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/we-emby-01.jpg"
  },
  {
    "names": [
      "vemby"
    ],
    "name": "vemby-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/vemby-emby.png"
  },
  {
    "names": [
      "青柠🍋映画"
    ],
    "name": "qingning",
    "url": "https://raw.githubusercontent.com/ftufkc/emby-icon/main/icon/qingning.png"
  },
  {
    "names": [
      "Niubi"
    ],
    "name": "niubi｜牛逼 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/niubi-01.jpg"
  },
  {
    "names": [
      "Long emby"
    ],
    "name": "long-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/long-emby.png"
  },
  {
    "names": [
      "kiku"
    ],
    "name": "Kiku 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/KikuEmby-01.png"
  },
  {
    "names": [
      "panda cine"
    ],
    "name": "PandaCINE",
    "url": "https://emby-icon.vercel.app/icons/PandaCINE.png"
  },
  {
    "names": [
      "风月阁"
    ],
    "name": "风月阁",
    "url": "https://cdn.imgos.cn/vip/2026/03/30/69c9d27dedd8a.jpg"
  },
  {
    "names": [
      "臻影"
    ],
    "name": "zhenying｜臻影 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/zhenying-01.jpg"
  },
  {
    "names": [
      "宸澄"
    ],
    "name": "chencheng｜宸澄",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-batch-21badcff-1be2-4012-ab5d-c005fe6f4bdd.jpg"
  },
  {
    "names": [
      "Ember"
    ],
    "name": "ember-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/ember-emby.png"
  },
  {
    "names": [
      "悲伤小鸡"
    ],
    "name": "悲伤小鸡",
    "url": "https://cdn.imgos.cn/vip/2026/03/07/69ab5a36c5103.jpg"
  },
  {
    "names": [
      "享境Luxrealm EA"
    ],
    "name": "Luxrealm 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Luxrealm-01.png"
  },
  {
    "names": [
      "云海"
    ],
    "name": "yunhai｜云海 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/yunhai-01.jpg"
  },
  {
    "names": [
      "黑猫影视"
    ],
    "name": "blackcatfilm-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/blackcatfilm-emby.png"
  },
  {
    "names": [
      "StevenEmby"
    ],
    "name": "Steven-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/Steven-emby.png"
  },
  {
    "names": [
      "步兵营地"
    ],
    "name": "步兵营地",
    "url": "https://s3.bmp.ovh/2026/06/17/yo9lXZd5.png"
  },
  {
    "names": [
      "Guaiembypro"
    ],
    "name": "GuaiembyPro",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/GuaiembyPro.png"
  },
  {
    "names": [
      "临境Liminal EA"
    ],
    "name": "Liminal 03",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/Liminal.png"
  },
  {
    "names": [
      "花初"
    ],
    "name": "HuaChu 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/HuachuEmby.png"
  },
  {
    "names": [
      "百花剧院"
    ],
    "name": "baihuajuyuan｜百花剧院 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/baihuajuyuan-01.jpg"
  },
  {
    "names": [
      "龟仙屋"
    ],
    "name": "GuiXianWu 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/GuiXianWu-01.png"
  },
  {
    "names": [
      "叶子硬盘服"
    ],
    "name": "叶子硬盘服",
    "url": "https://s3.bmp.ovh/imgs/2026/01/01/ffc1c14756fbe51f.jpeg"
  },
  {
    "names": [
      "结束バンドWeb"
    ],
    "name": "结束",
    "url": "https://cdn.imgos.cn/vip/2026/01/14/69674b3f24500.jpg"
  },
  {
    "names": [
      "星影"
    ],
    "name": "XYing XingYing 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/XYingEmby-01.png"
  },
  {
    "names": [
      "SaturDay.Next"
    ],
    "name": "SaturDayNext SDN",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/SaturDayNext.png"
  },
  {
    "names": [
      "乐蛙"
    ],
    "name": "LeWa 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LewaMovie-01.png"
  },
  {
    "names": [
      "MB闷豹"
    ],
    "name": "MenBao",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MenBao.png"
  },
  {
    "names": [
      "Nya Media Chat"
    ],
    "name": "NyaMedia 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/NyaMedia-01.png"
  },
  {
    "names": [
      "桃子peach"
    ],
    "name": "Peach 03",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Peach.png"
  },
  {
    "names": [
      "BBemby"
    ],
    "name": "bb-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/bb-emby.png"
  },
  {
    "names": [
      "youno公益",
      "Youno 公费（历史档）"
    ],
    "name": "Youno 06",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/youno-01.png"
  },
  {
    "names": [
      "nox_emby"
    ],
    "name": "NOX 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/NoxEmby-01.png"
  },
  {
    "names": [
      "宸宇公益服"
    ],
    "name": "chenyu｜宸宇",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261120073357249-614b08cc.png"
  },
  {
    "names": [
      "OkEmby"
    ],
    "name": "Okemby",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/Okemby.png"
  },
  {
    "names": [
      "月饼"
    ],
    "name": "yuebing｜月饼 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/yuebing-01.png"
  },
  {
    "names": [
      "终点站"
    ],
    "name": "Terminus 03",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Terminus.png"
  },
  {
    "names": [
      "麦当劳MDL"
    ],
    "name": "mdl｜麦当劳 02",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/mdl-02.jpg"
  },
  {
    "names": [
      "SaturDay.Lite"
    ],
    "name": "SaturDayLite",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/SaturDayLite.png"
  },
  {
    "names": [
      "EchoFlix-回声"
    ],
    "name": "Echoflix",
    "url": "https://raw.githubusercontent.com/ginibond/ginibond/main/Icons/collection/Echoflix.png"
  },
  {
    "names": [
      "茶百道"
    ],
    "name": "chabaidao｜茶百道 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/chabaidao-01.png"
  },
  {
    "names": [
      "瞬影",
      "瞬影Pro",
      "瞬影 PRO",
      "瞬影VIP",
      "瞬影 VIP"
    ],
    "name": "shunying｜瞬影 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/shunying-01.png"
  },
  {
    "names": [
      "MSYK影库-公益服"
    ],
    "name": "gyfmsky-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/gyfmsky-emby.png"
  },
  {
    "names": [
      "ETFLIX-公益"
    ],
    "name": "ETFLIX 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ETFLIX-01.png"
  },
  {
    "names": [
      "Mirai"
    ],
    "name": "Mirai 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MiraiEmby-01.png"
  },
  {
    "names": [
      "nayovo"
    ],
    "name": "Nayovo 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Nayovo-01.png"
  },
  {
    "names": [
      "这只猫"
    ],
    "name": "zhezhimao｜这只猫",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261025091220855-ecf0f8c4.png"
  },
  {
    "names": [
      "茉莉"
    ],
    "name": "moli｜茉莉",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261122182744855-8c2b88d9.png"
  },
  {
    "names": [
      "ChilledMelon🍉"
    ],
    "name": "ChilledMelon BingZhenXiGua DaiGua 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ChilledMelon-01.png"
  },
  {
    "names": [
      "折纸"
    ],
    "name": "zhezhi 02",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/Zhezhi.png"
  },
  {
    "names": [
      "予初"
    ],
    "name": "yuchu｜予初 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/yuchu-01.png"
  },
  {
    "names": [
      "emos"
    ],
    "name": "emos 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/emos-01.png"
  },
  {
    "names": [
      "SNTP Lite v5"
    ],
    "name": "SNTPMediaLite 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/SNTPMediaLite-01.png"
  },
  {
    "names": [
      "海豚emby",
      "海豚emby"
    ],
    "name": "海豚",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261102122939923-c9110fb4.png"
  },
  {
    "names": [
      "Chef’s Secret Menu",
      "Chef’s Secret Menu",
      "大厨的神秘菜单"
    ],
    "name": "ChefSecretMenu｜大厨 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/chefsecretmenu-01.png"
  },
  {
    "names": [
      "Aetrix"
    ],
    "name": "Aetrix",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/AetrixEmby.png"
  },
  {
    "names": [
      "BDL emby"
    ],
    "name": "BDL",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-batch-19bb922e-0761-441d-8e4e-be8e6de58bcc.png"
  },
  {
    "names": [
      "CC公益"
    ],
    "name": "CcEmby",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/CcEmby.png"
  },
  {
    "names": [
      "MJJ"
    ],
    "name": "mjj 02",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Mjj.png"
  },
  {
    "names": [
      "Odyssey-奥德赛"
    ],
    "name": "Odyssey",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Odyssey.png"
  },
  {
    "names": [
      "ASK"
    ],
    "name": "Ask 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Ask.png"
  },
  {
    "names": [
      "益禾堂"
    ],
    "name": "益禾堂",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261124145539099-6764353c.png"
  },
  {
    "names": [
      "Panda TV"
    ],
    "name": "pandaTV",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/06jichang/pandaTV.png"
  },
  {
    "names": [
      "夏天"
    ],
    "name": "XiaTian 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/XiatianEmby-01.png"
  },
  {
    "names": [
      "哇哇叫"
    ],
    "name": "WaWaJiao",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/WaWaJiao.png"
  },
  {
    "names": [
      "梦蝶"
    ],
    "name": "MengDie 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MengDie.png"
  },
  {
    "names": [
      "doubon"
    ],
    "name": "Doubon 06",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/doubon-01.png"
  },
  {
    "names": [
      "银河列车"
    ],
    "name": "GingaRessha YinHeLieChe 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/GingaRessha-01.png"
  },
  {
    "names": [
      "lily公益服"
    ],
    "name": "Lily 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LilyEmby-01.png"
  },
  {
    "names": [
      "Lily公费服"
    ],
    "name": "Lily 02",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LilyEmby-02.png"
  },
  {
    "names": [
      "HOHAI 公益"
    ],
    "name": "Hohai 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/HohaiEmby-01.png"
  },
  {
    "names": [
      "HOHAI 公费"
    ],
    "name": "Hohai 02",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/HohaiEmby-02.png"
  },
  {
    "names": [
      "星烁",
      "Starsho-星烁"
    ],
    "name": "StarSho XingShuo",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/StarSho.png"
  },
  {
    "names": [
      "猫窝影音公益服",
      "猫窝影音",
      "猫窝",
      "猫窝影音pro"
    ],
    "name": "MaoWoYingShi 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MaoWoYingShi-01.png"
  },
  {
    "names": [
      "帝服"
    ],
    "name": "di｜帝服透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/di-transparent-01.png"
  },
  {
    "names": [
      "盒马生鲜"
    ],
    "name": "hemaxiansheng｜盒马鲜生 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/hemaxiansheng-01.jpg"
  },
  {
    "names": [
      "流光画廊",
      "流光画廊🔞"
    ],
    "name": "liuguanghualang｜流光画廊透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/liuguanghualang-transparent-01.png"
  },
  {
    "names": [
      "纸片人"
    ],
    "name": "ZhiPianRen 01",
    "url": "https://emby-icon.vercel.app/icons/ZhiPianRen.PNG"
  },
  {
    "names": [
      "稳健115",
      "稳健 115"
    ],
    "name": "WenJian 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Wenjian-01.png"
  },
  {
    "names": [
      "略略略 emby",
      "略略略"
    ],
    "name": "略略略",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-batch-5e013899-7717-4c42-91ce-2ada563e1da8.png"
  },
  {
    "names": [
      "飞了个喵"
    ],
    "name": "Meowfly FeiLeGeMiao 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Meowfly-01.png"
  },
  {
    "names": [
      "真营养快线"
    ],
    "name": "yingyangkuaixian｜营养快线透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/yingyangkuaixian-transparent-01.png"
  },
  {
    "names": [
      "AlphaTV",
      "Alpha",
      "AlphaTV 海外服"
    ],
    "name": "AlphaTV 01",
    "url": "https://cdn.imgos.cn/vip/2026/01/04/6959fe1b48673.jpg"
  },
  {
    "names": [
      "Misty"
    ],
    "name": "Misty 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Misty.png"
  },
  {
    "names": [
      "Charon"
    ],
    "name": "charon-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/charon-emby.png"
  },
  {
    "names": [
      "PiliPili",
      "pilpil"
    ],
    "name": "PiliPili 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/PiliPili-01.png"
  },
  {
    "names": [
      "见手青Emby公益服",
      "见手青"
    ],
    "name": "Jianshouqing 01",
    "url": "https://cdn.imgos.cn/vip/2026/01/03/695931ed3da57.png"
  },
  {
    "names": [
      "ZOX公益服",
      "Zox"
    ],
    "name": "Zox 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Zox.png"
  },
  {
    "names": [
      "Shrek Emby"
    ],
    "name": "Shrek 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ShrekEmby.png"
  },
  {
    "names": [
      "misayaemby"
    ],
    "name": "Misaya 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MisayaMedia-01.png"
  },
  {
    "names": [
      "404 Not Found 公益服"
    ],
    "name": "404NotFound 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/404NotFound-01.png"
  },
  {
    "names": [
      "Gousen"
    ],
    "name": "Gousen 01",
    "url": "https://raw.githubusercontent.com/Carrottor/carrot_icon_1/main/icon/Gousen.png"
  },
  {
    "names": [
      "Unbound Emby"
    ],
    "name": "Unbound 01",
    "url": "https://cdn.imgos.cn/vip/2026/01/25/69750c3213053.jpg"
  },
  {
    "names": [
      "SaturDay.Lite+"
    ],
    "name": "SaturDay.Lite+",
    "url": "https://cdn.imgos.cn/vip/2026/03/16/69b7bf9add351.png"
  },
  {
    "names": [
      "FWorks Network Emby"
    ],
    "name": "FWorks 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/FWorksEmby-01.png"
  },
  {
    "names": [
      "惊蛰_EMBY",
      "惊蛰"
    ],
    "name": "JingZhe 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/JingzheEmby-01.png"
  },
  {
    "names": [
      "墨云阁"
    ],
    "name": "moyunge｜墨云阁 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/moyunge-01.png"
  },
  {
    "names": [
      "KL EMBY"
    ],
    "name": "KL 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/KLEmby-01.png"
  },
  {
    "names": [
      "Lunaris"
    ],
    "name": "Lunaris 01",
    "url": "https://s3.bmp.ovh/2026/06/21/WvhzAnLR.png"
  },
  {
    "names": [
      "AniSaga!!",
      "Anisaga"
    ],
    "name": "AniSaga 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/AniSaga-01.png"
  },
  {
    "names": [
      "Coolgua"
    ],
    "name": "Coolgua 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Coolgua-01.png"
  },
  {
    "names": [
      "Embydada"
    ],
    "name": "embydada",
    "url": "https://cdn.imgos.cn/vip/2026/04/23/69e9ee2faa0dc.png"
  },
  {
    "names": [
      "【飞跃】彩虹",
      "飞跃彩虹"
    ],
    "name": "Feiyue_caihong",
    "url": "https://cdn.imgos.cn/vip/2026/01/03/6959316a52823.png"
  },
  {
    "names": [
      "ntRRR"
    ],
    "name": "NTRRR 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/NTRRR.png"
  },
  {
    "names": [
      "Le Emby"
    ],
    "name": "Le 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LeEmby-01.png"
  },
  {
    "names": [
      "Tank"
    ],
    "name": "Tank",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Tank.png"
  },
  {
    "names": [
      "Magpie（喜鹊）",
      "Magpie喜鹊"
    ],
    "name": "Magpie XiQue",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Magpie.png"
  },
  {
    "names": [
      "VVPro 公费服",
      "VVPro"
    ],
    "name": "vvpro 01",
    "url": "https://s3.bmp.ovh/2026/03/02/nma5aQDL.png"
  },
  {
    "names": [
      "ETFLIX 公费服",
      "ETFLIX"
    ],
    "name": "ETFLIX 02",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ETFLIX-02.png"
  },
  {
    "names": [
      "Faemby"
    ],
    "name": "fa-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/fa-emby.png"
  },
  {
    "names": [
      "SaturDay.Premium"
    ],
    "name": "SaturDay.Premium",
    "url": "https://cdn.imgos.cn/vip/2026/01/04/695a01571e3c8.png"
  },
  {
    "names": [
      "Echo-Pro"
    ],
    "name": "EchoFlix_Pro",
    "url": "https://cdn.imgos.cn/vip/2026/01/03/695930c09605e.png"
  },
  {
    "names": [
      "芙服"
    ],
    "name": "芙服",
    "url": "https://cdn.imgos.cn/vip/2026/01/07/695d3c664e6b6.jpg"
  },
  {
    "names": [
      "【飞跃】吹大牛"
    ],
    "name": "飞跃吹大牛",
    "url": "https://cdn.imgos.cn/vip/2026/01/17/696b7e800394c.png"
  },
  {
    "names": [
      "Nanflix Plus",
      "Nanflix Plus天南"
    ],
    "name": "Nanflix TianNan 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Nanflix-01.png"
  },
  {
    "names": [
      "憨豆emby普通服",
      "憨豆"
    ],
    "name": "HanDou 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/HandouEmby-01.png"
  },
  {
    "names": [
      "守候影院",
      "守候影院 Premium",
      "SNTP Premium"
    ],
    "name": "sntp｜守候公益 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/sntp-01.png"
  },
  {
    "names": [
      "麦当劳MDL公益硬盘服",
      "麦当劳公益"
    ],
    "name": "mdl-gy",
    "url": "https://raw.githubusercontent.com/Carrottor/carrot_icon_1/main/icon/mdl-gy.png"
  },
  {
    "names": [
      "麦当劳公费"
    ],
    "name": "mdl-gf",
    "url": "https://raw.githubusercontent.com/Carrottor/carrot_icon_1/main/icon/mdl-gf.png"
  },
  {
    "names": [
      "启源"
    ],
    "name": "启源",
    "url": "https://cdn.imgos.cn/vip/2026/01/08/695fb824c4218.jpg"
  },
  {
    "names": [
      "Omega",
      "欧米茄"
    ],
    "name": "Omega",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/Omega.png"
  },
  {
    "names": [
      "Crab",
      "螃蟹"
    ],
    "name": "Crab 01",
    "url": "https://cdn.imgos.cn/vip/2026/01/06/695cfcb1f032e.png"
  },
  {
    "names": [
      "鸢尾 Iris",
      "Iris",
      "鸢尾",
      "鸢尾Iris"
    ],
    "name": "Iris YuanWei 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Iris-01.png"
  },
  {
    "names": [
      "Echo-Super"
    ],
    "name": "Echo-Super",
    "url": "https://cdn.imgos.cn/vip/2026/03/27/69c62be8a79f0.jpg"
  },
  {
    "names": [
      "SaturDay.Xperience",
      "SDX"
    ],
    "name": "SaturDay.Xperience",
    "url": "https://cdn.imgos.cn/vip/2026/01/04/695a0116d8245.png"
  },
  {
    "names": [
      "Ayt Plus",
      "Ayt Plus公益"
    ],
    "name": "AytPlus",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/AytPlus.png"
  },
  {
    "names": [
      "CineTrail公费"
    ],
    "name": "CineTrail YingJi 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/CineTrail-01.png"
  },
  {
    "names": [
      "Edge Emby"
    ],
    "name": "Edge_emby",
    "url": "https://raw.githubusercontent.com/ginibond/ginibond/main/Icons/collection/Edge_emby.png"
  },
  {
    "names": [
      "ASK ASH"
    ],
    "name": "AskAsh 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/AskAsh-01.png"
  },
  {
    "names": [
      "HXD"
    ],
    "name": "HXD 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/HXDEmby-01.png"
  },
  {
    "names": [
      "Roseveil"
    ],
    "name": "Roseveil",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Roseveil.png"
  },
  {
    "names": [
      "Raisemby-众映"
    ],
    "name": "zhongying-raise-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/zhongying-raise-emby.png"
  },
  {
    "names": [
      "KFC"
    ],
    "name": "KFC｜肯德基 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/kfc-01.jpg"
  },
  {
    "names": [
      "蘑菇Pro",
      "蘑菇海外"
    ],
    "name": "蘑菇Pro",
    "url": "https://s3.bmp.ovh/imgs/2025/12/21/5c5b3762adf37537.png"
  },
  {
    "names": [
      "蘑菇UItra",
      "蘑菇Ultra"
    ],
    "name": "mogu-ultra｜蘑菇Ultra 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/mogu-ultra-01.jpg"
  },
  {
    "names": [
      "深夜食堂"
    ],
    "name": "ShenYeShiTang 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/DeepEmby-01.png"
  },
  {
    "names": [
      "Dpeak"
    ],
    "name": "DPeak",
    "url": "https://raw.githubusercontent.com/ginibond/ginibond/main/Icons/collection/DPeak.png"
  },
  {
    "names": [
      "PeekPeek"
    ],
    "name": "PeekPeek",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/PeekpeekEmby.png"
  },
  {
    "names": [
      "Lumen"
    ],
    "name": "Lumen-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/Lumen-emby.png"
  },
  {
    "names": [
      "探花TV🔞",
      "探花TV"
    ],
    "name": "TanhuaTV｜透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/tanhuatv-transparent-01.png"
  },
  {
    "names": [
      "Starharn-星瀚"
    ],
    "name": "StarHarn XingHan",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/StarHarn.png"
  },
  {
    "names": [
      "观澜·GUANLAN",
      "观澜"
    ],
    "name": "观澜",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261129123051508-b5d09a64.png"
  },
  {
    "names": [
      "光影",
      "光影Ultra"
    ],
    "name": "光影",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261102120008530-a4a78167.png"
  },
  {
    "names": [
      "GUAI"
    ],
    "name": "guai｜透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/guai-transparent-01.png"
  },
  {
    "names": [
      "青梅映画"
    ],
    "name": "QingMeiYingHua 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/QingMeiYingHua-01.png"
  },
  {
    "names": [
      "桜色男孩🔞",
      "桜色男孩"
    ],
    "name": "桜色男孩",
    "url": "https://cdn.imgos.cn/vip/2026/04/08/69d541e550a21.jpg"
  },
  {
    "names": [
      "UHD"
    ],
    "name": "UHD 01",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/UHD.png"
  },
  {
    "names": [
      "Msky影院"
    ],
    "name": "Msky 09",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/msky-01.png"
  },
  {
    "names": [
      "Jellyfish水母",
      "Jellyfish 水母",
      "Jellyfish",
      "水母"
    ],
    "name": "jellyfish-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/jellyfish-emby.png"
  },
  {
    "names": [
      "临境 Liminal"
    ],
    "name": "Liminal LinJing 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Liminal-01.png"
  },
  {
    "names": [
      "稳健"
    ],
    "name": "WenJian 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Wenjian-01.png"
  },
  {
    "names": [
      "Potdot"
    ],
    "name": "potdot 01",
    "url": "https://cdn.imgos.cn/vip/2026/02/11/698bebe7859b9.png"
  },
  {
    "names": [
      "Monta HD"
    ],
    "name": "MontaHD",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MontaHD-01.png"
  },
  {
    "names": [
      "KiTi"
    ],
    "name": "KiTi",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/KiTiEmby-03.png"
  },
  {
    "names": [
      "Paolu"
    ],
    "name": "suishipaolu｜随时跑路 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/suishipaolu-01.png"
  },
  {
    "names": [
      "享境 Luxrealm"
    ],
    "name": "Luxrealm 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Luxrealm-01.png"
  },
  {
    "names": [
      "Terminus+"
    ],
    "name": "Terminus 03",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Terminus.png"
  },
  {
    "names": [
      "W佬"
    ],
    "name": "W佬",
    "url": "https://cdn.imgos.cn/vip/2026/01/18/696cce1253be5.png"
  },
  {
    "names": [
      "GeeTV"
    ],
    "name": "GeeTV 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/GeeTV-01.png"
  },
  {
    "names": [
      "Youno Air"
    ],
    "name": "Youno 06",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/youno-01.png"
  },
  {
    "names": [
      "Youno Plus"
    ],
    "name": "youno_plus 01",
    "url": "https://cdn.imgos.cn/vip/2026/02/07/6986c57f34d20.jpeg"
  },
  {
    "names": [
      "OWN EMBY"
    ],
    "name": "Ownemby",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/Ownemby.png"
  },
  {
    "names": [
      "假日飞行家",
      "飞行家公益服"
    ],
    "name": "假日飞行家方形",
    "url": "https://cdn.imgos.cn/vip/2026/02/26/69a023c6d1a49.jpg"
  },
  {
    "names": [
      "MYGO"
    ],
    "name": "MYGO",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261128105611269-3edc4eb0.png"
  },
  {
    "names": [
      "临境 Liminal 302"
    ],
    "name": "Liminal 302",
    "url": "https://s3.bmp.ovh/2026/03/03/dJwbtfxy.jpg"
  },
  {
    "names": [
      "Youno Pro"
    ],
    "name": "Youno Pro",
    "url": "https://cdn.imgos.cn/vip/2026/01/08/695fcd771f791.jpeg"
  },
  {
    "names": [
      "茶包影视"
    ],
    "name": "chabao｜茶包影视 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/chabao-01.png"
  },
  {
    "names": [
      "终点站Terminus"
    ],
    "name": "Terminus 03",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Terminus.png"
  },
  {
    "names": [
      "Nebula-星云"
    ],
    "name": "Nebula 02",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Nebula.png"
  },
  {
    "names": [
      "EchoFIix-回声"
    ],
    "name": "Echoflix",
    "url": "https://raw.githubusercontent.com/ginibond/ginibond/main/Icons/collection/Echoflix.png"
  },
  {
    "names": [
      "NiuBi🔞"
    ],
    "name": "niubi｜牛逼 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/niubi-01.jpg"
  },
  {
    "names": [
      "步兵营地🔞"
    ],
    "name": "bubingyingdi｜步兵营地透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/bubingyingdi-transparent-01.png"
  },
  {
    "names": [
      "风月阁🔞"
    ],
    "name": "fengyuege｜透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/fengyuege-transparent-01.png"
  },
  {
    "names": [
      "结束乐队"
    ],
    "name": "结束",
    "url": "https://cdn.imgos.cn/vip/2026/01/14/69674b3f24500.jpg"
  },
  {
    "names": [
      "冰镇西瓜"
    ],
    "name": "Bingzhenxigua 01",
    "url": "https://cdn.imgos.cn/vip/2026/01/03/6959301d6e1ad.png"
  },
  {
    "names": [
      "SNTP Standard"
    ],
    "name": "sntp｜守候公益 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/sntp-01.png"
  },
  {
    "names": [
      "GUAI Pro"
    ],
    "name": "guaiPro 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/guaipro-01.png"
  },
  {
    "names": [
      "非越"
    ],
    "name": "feiyue｜非越媒体库 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/feiyue-01.png"
  },
  {
    "names": [
      "OK"
    ],
    "name": "OK 06",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/ok-01.png"
  },
  {
    "names": [
      "宸宇"
    ],
    "name": "chenyu｜宸宇",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261120073357249-614b08cc.png"
  },
  {
    "names": [
      "拾光"
    ],
    "name": "拾光",
    "url": "https://cdn.imgos.cn/vip/2026/04/10/69d8f859472c3.jpg"
  },
  {
    "names": [
      "茉莉花"
    ],
    "name": "moli｜茉莉",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261122182744855-8c2b88d9.png"
  },
  {
    "names": [
      "Nox"
    ],
    "name": "NOX 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/NoxEmby-01.png"
  },
  {
    "names": [
      "Peach桃子"
    ],
    "name": "Peach 03",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Peach.png"
  },
  {
    "names": [
      "予初Emby"
    ],
    "name": "yuchu｜予初 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/yuchu-01.png"
  },
  {
    "names": [
      "Sntp.Lite"
    ],
    "name": "SNTPMediaLite 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/SNTPMediaLite-01.png"
  },
  {
    "names": [
      "影桥"
    ],
    "name": "YingQiao 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/YingQiao-01.png"
  },
  {
    "names": [
      "湾湾115私服"
    ],
    "name": "WanWan 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/WanwanEmby-01.png"
  },
  {
    "names": [
      "特卡影城"
    ],
    "name": "Teka",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Teka.png"
  },
  {
    "names": [
      "垃圾影视1111",
      "1111"
    ],
    "name": "Loser 1111 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Loser.1111-01.png"
  },
  {
    "names": [
      "拼好服"
    ],
    "name": "PinHaoFu 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Pinhaofu-01.png"
  },
  {
    "names": [
      "游骑兵",
      "飞跃游骑兵",
      "飞跃游骑兵🔞",
      "【飞跃】游骑兵",
      "【飞跃】游骑兵🔞"
    ],
    "name": "YouQiBing YQB",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/YouQiBing.png"
  },
  {
    "names": [
      "69硬盘服"
    ],
    "name": "69yun_dpx",
    "url": "https://raw.githubusercontent.com/ginibond/ginibond/main/Icons/collection/69yun_dpx.png"
  },
  {
    "names": [
      "驭龍",
      "驭龙"
    ],
    "name": "Longcc YuLong",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LongccEmby.png"
  },
  {
    "names": [
      "二次元emby"
    ],
    "name": "Nijigen ErCiYuan 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/NijigenEmby-01.png"
  },
  {
    "names": [
      "紫罗兰"
    ],
    "name": "Violet ZiLuoLan",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/VioletEmby.png"
  },
  {
    "names": [
      "一点点"
    ],
    "name": "ALittleTea YiDianDian",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ALittleTea.png"
  },
  {
    "names": [
      "泥嚎"
    ],
    "name": "Hello NiHao 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/HelloEmby-01.png"
  },
  {
    "names": [
      "佬友记"
    ],
    "name": "laoyouji 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LaoYouJi.png"
  },
  {
    "names": [
      "Lemby"
    ],
    "name": "Lemby 01",
    "url": "https://emby-icon.vercel.app/icons/Lemby.PNG"
  },
  {
    "names": [
      "小虾米emby服"
    ],
    "name": "XiaoXiaMi 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/XiaoXiaMi-01.png"
  },
  {
    "names": [
      "片刻影视解说"
    ],
    "name": "Pianke",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/Pianke.png"
  },
  {
    "names": [
      "Anime动漫城"
    ],
    "name": "Anime 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Anime-01.png"
  },
  {
    "names": [
      "Paul_电报服"
    ],
    "name": "Paul 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Paul.png"
  },
  {
    "names": [
      "桜落庭"
    ],
    "name": "SakuraChiritei YingLuoTing 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/SakuraChiritei-01.png"
  },
  {
    "names": [
      "沪上阿姨"
    ],
    "name": "AunteaJenny HuShangAYi 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/AunteaJenny-01.png"
  },
  {
    "names": [
      "Lyrebird（琴鸟）"
    ],
    "name": "Lyrebird 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Lyrebird-01.png"
  },
  {
    "names": [
      "BigTV（BDD）"
    ],
    "name": "Bdd",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Bdd.png"
  },
  {
    "names": [
      "CineBay｜避风港"
    ],
    "name": "CineBay BiFengGang",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/CineBay.png"
  },
  {
    "names": [
      "小姨子"
    ],
    "name": "XYZ XiaoYiZi 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/xyzemby-01.png"
  },
  {
    "names": [
      "流影社"
    ],
    "name": "LiuYingShe 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LiuYingShe-01.png"
  },
  {
    "names": [
      "大V影院"
    ],
    "name": "DVFilm DaV",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/DVFilm.png"
  },
  {
    "names": [
      "清风云"
    ],
    "name": "qingfengyun",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/06jichang/qingfengyun.png"
  },
  {
    "names": [
      "映月"
    ],
    "name": "HardMoon YingYue",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/HardMoon.png"
  },
  {
    "names": [
      "Raise 115"
    ],
    "name": "Raise-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/Raise-emby.png"
  },
  {
    "names": [
      "灵车"
    ],
    "name": "lingche 01",
    "url": "https://s3.bmp.ovh/2026/05/06/5rItz4aI.jpg"
  },
  {
    "names": [
      "NookReel｜星幕"
    ],
    "name": "NookReel XingMu",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/NookReel.png"
  },
  {
    "names": [
      "1111 高码服"
    ],
    "name": "1111_gaoma",
    "url": "https://raw.githubusercontent.com/ginibond/ginibond/main/Icons/collection/1111_gaoma.png"
  },
  {
    "names": [
      "GUAI Pron🔞",
      "GUAI Porn",
      "GUAI Pron",
      "GUAI Porn🔞"
    ],
    "name": "guai｜透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/guai-transparent-01.png"
  },
  {
    "names": [
      "老友记"
    ],
    "name": "Laoyou",
    "url": "https://raw.githubusercontent.com/baiitang/Sakura/main/Fileball/Fang/icon/Laoyou.png"
  },
  {
    "names": [
      "69基础服"
    ],
    "name": "69Yun",
    "url": "https://cdn.imgos.cn/vip/2026/01/03/69592fa39721b.png"
  },
  {
    "names": [
      "起点站"
    ],
    "name": "Qidianzhan 01",
    "url": "https://cdn.imgos.cn/vip/2026/01/04/6959fde201ea3.jpg"
  },
  {
    "names": [
      "取经阁🔞"
    ],
    "name": "QuJingGe",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/QuJingGe.png"
  },
  {
    "names": [
      "AIpha-Pro",
      "Alpha-Pro"
    ],
    "name": "AlphaTV-PRO",
    "url": "https://cdn.imgos.cn/vip/2026/01/04/6959fe1ec2574.jpg"
  },
  {
    "names": [
      "黑色星期五"
    ],
    "name": "heisexingqiwuBlack_Friday-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/heisexingqiwuBlack_Friday-emby.png"
  },
  {
    "names": [
      "Msky影库-公费服"
    ],
    "name": "Msky 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MskyEmby-01.png"
  },
  {
    "names": [
      "大大大西瓜"
    ],
    "name": "XiGua 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/XiGua.png"
  },
  {
    "names": [
      "一之濑琴美的公益服电视台"
    ],
    "name": "ichinosekotomifan",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ichinosekotomifan.png"
  },
  {
    "names": [
      "二刺螈"
    ],
    "name": "Erciyuan",
    "url": "https://cdn.imgos.cn/vip/2026/01/03/695931443b0b2.png"
  },
  {
    "names": [
      "Fiti Pro CDN"
    ],
    "name": "Fiti 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Fiti.png"
  },
  {
    "names": [
      "Fiti Pro 海外"
    ],
    "name": "Fiti 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Fiti.png"
  },
  {
    "names": [
      "野草地"
    ],
    "name": "YCD YeCaoDi",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/YeCaoDi.png"
  },
  {
    "names": [
      "快乐小猫"
    ],
    "name": "kuailexiaomao-mtdb-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/kuailexiaomao-mtdb-emby.png"
  },
  {
    "names": [
      "云海🔞"
    ],
    "name": "yunhai｜云海 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/yunhai-01.jpg"
  },
  {
    "names": [
      "Panda熊猫"
    ],
    "name": "PandaTV XiongMao 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/PandaTV-01.png"
  },
  {
    "names": [
      "X私服"
    ],
    "name": "X",
    "url": "https://emby-icon.vercel.app/icons/X.PNG"
  },
  {
    "names": [
      "星幕社区"
    ],
    "name": "NookReel XingMu",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/NookReel.png"
  },
  {
    "names": [
      "飞幕"
    ],
    "name": "FeiMu",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/FeimuTV.png"
  },
  {
    "names": [
      "周三晚"
    ],
    "name": "ZhouSanWan 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ZhouSanWan-01.png"
  },
  {
    "names": [
      "钟陌"
    ],
    "name": "钟陌",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261113162543923-9de1668f.png"
  },
  {
    "names": [
      "Hualu"
    ],
    "name": "HuaLu 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/HualuEmby-01.png"
  },
  {
    "names": [
      "一起乐呵乐呵"
    ],
    "name": "lehelehe-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/lehelehe-emby.png"
  },
  {
    "names": [
      "NON"
    ],
    "name": "NON",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/NONEmby.png"
  },
  {
    "names": [
      "神秘礼物"
    ],
    "name": "shenmiliwu｜神秘礼物透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/shenmiliwu-transparent-01.png"
  },
  {
    "names": [
      "蜗牛emby"
    ],
    "name": "蜗牛-蓝 02",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261113164227928-2626a77a.png"
  },
  {
    "names": [
      "挂壁影视"
    ],
    "name": "GuaBi",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/GuabiTV.png"
  },
  {
    "names": [
      "一柱擎天"
    ],
    "name": "YiZhuQingTian ZMFS ZMGS",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/YiZhuQingTian.png"
  },
  {
    "names": [
      "phoenix"
    ],
    "name": "Phoenix",
    "url": "https://s3.bmp.ovh/2026/09/26/fUnb7pzr.png"
  },
  {
    "names": [
      "Miorina"
    ],
    "name": "Miorina 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Miorina.png"
  },
  {
    "names": [
      "猫窝115",
      "猫窝GD"
    ],
    "name": "MaoWoYingShi 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/MaoWoYingShi-01.png"
  },
  {
    "names": [
      "Marmot"
    ],
    "name": "Marmot 02",
    "url": "https://raw.githubusercontent.com/Softlyx/Fileball/main/FANG/Marmot.png"
  },
  {
    "names": [
      "Ai"
    ],
    "name": "AI",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/AiEmby.png"
  },
  {
    "names": [
      "PlayZ"
    ],
    "name": "PlayZ 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/PlayzEmby-01.png"
  },
  {
    "names": [
      "M 臻享"
    ],
    "name": "M_Entertainment",
    "url": "https://raw.githubusercontent.com/ginibond/ginibond/main/Icons/collection/M_Entertainment.png"
  },
  {
    "names": [
      "Polo"
    ],
    "name": "polo-emby 01",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/polo-emby.png"
  },
  {
    "names": [
      "Robo"
    ],
    "name": "Robo-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/Robo-emby.png"
  },
  {
    "names": [
      "炊烟袅袅"
    ],
    "name": "ChuiYanNiaoNiao Cynn",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ChuiYanNiaoNiao.png"
  },
  {
    "names": [
      "算艺轩"
    ],
    "name": "suanyixuan-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/suanyixuan-emby.png"
  },
  {
    "names": [
      "Temby"
    ],
    "name": "Temby 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/Temby.png"
  },
  {
    "names": [
      "Raisemby-众筹"
    ],
    "name": "zhongchouraise-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/zhongchouraise-emby.png"
  },
  {
    "names": [
      "Raisemby-众影"
    ],
    "name": "Raise-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/Raise-emby.png"
  },
  {
    "names": [
      "鲲鹏ROC"
    ],
    "name": "Roc 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/RocEmby-01.png"
  },
  {
    "names": [
      "VODY 影视公益"
    ],
    "name": "vody 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/vody-01.png"
  },
  {
    "names": [
      "登高CLIMB HIGH"
    ],
    "name": "ClimbHigh DengGao 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/ClimbHigh-01.png"
  },
  {
    "names": [
      "叶子网盘"
    ],
    "name": "叶子网盘服",
    "url": "https://s3.bmp.ovh/imgs/2026/01/01/2e6a9750873d7035.jpeg"
  },
  {
    "names": [
      "营养快线旗舰店"
    ],
    "name": "yingyangkuaixian｜营养快线透明版 01",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/yingyangkuaixian-transparent-01.png"
  },
  {
    "names": [
      "启映"
    ],
    "name": "启映",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261216172914229-9460942c.png"
  },
  {
    "names": [
      "橘映"
    ],
    "name": "JuYing 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/JuYing-01.png"
  },
  {
    "names": [
      "悦通（悦视频）"
    ],
    "name": "Yuetong",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/06jichang/Yuetong.png"
  },
  {
    "names": [
      "棒棒堂"
    ],
    "name": "Lollipop BangBangTang 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/LollipopEmby-01.png"
  },
  {
    "names": [
      "二次鸢"
    ],
    "name": "IrisACG YuanWei",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/IrisACG.png"
  },
  {
    "names": [
      "蛋卷の家"
    ],
    "name": "蛋卷",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-batch-9e8e8401-f0a8-4e54-8c43-8b16b3a1d3f2.png"
  },
  {
    "names": [
      "Xiaola"
    ],
    "name": "XiaoLa",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/XiaolaEmby.png"
  },
  {
    "names": [
      "TOTORO猴赛雷"
    ],
    "name": "TOTORO",
    "url": "https://raw.githubusercontent.com/MaddestAlistar/LiangYou-IconLibrary/main/icons/liangyou/submission-20261025190638756-42c68922.png"
  },
  {
    "names": [
      "飞喵"
    ],
    "name": "feimiao-emby",
    "url": "https://raw.githubusercontent.com/lige47/QuanX-icon-rule/main/icon/emby/feimiao-emby.png"
  },
  {
    "names": [
      "新映视界"
    ],
    "name": "Gimy JuMi XinYingShiJie",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/GimyEmby.png"
  },
  {
    "names": [
      "云栖emby"
    ],
    "name": "YunXi 01",
    "url": "https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/Emby/YunxiEmby-01.png"
  },
  {
    "names": [
      "ONE Emby"
    ],
    "name": "ONE",
    "url": "https://cdn.imgos.cn/vip/2026/02/14/699018218b36e.jpg"
  }
];
const key=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[\s._·-]+/g,'');
const byName=new Map(wikiIcons.flatMap(icon=>icon.names.map(name=>[key(name),icon])));
export function wikiIcon(item){for(const name of [item.name,...(item.aliases||[])]){const icon=byName.get(key(name));if(icon)return icon.url}return ''}

/** Prefer the approved cover, then its library alternative; prefer local WebP within each source. */
export function avatarSources(item,approvedCover=''){
 const revised=safeCorrectionAvatar(item.avatarOverrideUrl)?[item.avatarOverrideUrl]:[];
 // Owner-provided avatar takes priority for this exact service.
 if([item.name,...(item.aliases||[])].some(name=>key(name)===key('光了个鸭')))return [...revised,new URL('./assets/emby-wiki-avatars/echo-guanglegeya-20261220.webp',import.meta.url).href,...new Set([approvedCover,wikiIcon(item)].filter(Boolean))];
 const urls=[...new Set([...revised,approvedCover,wikiIcon(item)].filter(Boolean))];
 return urls.flatMap(url=>{
  const file=avatarCache[url];
  return typeof file==='string'&&/^[a-f0-9]{32}\.webp$/.test(file)
   ?[new URL('./assets/emby-wiki-avatars/'+file,import.meta.url).href,url]:[url];
 });
}
export function attachWikiAvatar(img,sources,{alt='',onLoad=()=>{},onFail=()=>{}}={}){
 let index=0;
 img.alt=alt;img.loading='lazy';img.decoding='async';
 img.style.visibility='hidden';
 img.onload=()=>{img.style.visibility='';onLoad()};
 img.onerror=()=>{
  if(index<sources.length){img.src=sources[index++];return}
  img.onload=null;img.onerror=null;img.remove();onFail();
 };
 if(sources.length)img.src=sources[index++];
 else{img.remove();onFail()}
}
