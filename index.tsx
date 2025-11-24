import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";

// --- Types ---
interface Poem {
  type: string; // "Shi" or "Ci"
  title: string;
  dynasty: string;
  author: string;
  content: string;
  translation: string;
}

// --- Local Data (Expanded for optimized search speed) ---
const LOCAL_POEMS: Poem[] = [
  {
    type: "Shi",
    title: "静夜思",
    dynasty: "唐",
    author: "李白",
    content: "床前明月光，疑是地上霜。\n举头望明月，低头思故乡。",
    translation: "明亮的月光洒在床前的窗户纸上，好像地上泛起了一层霜。我禁不住抬起头来，看那天窗外空中的一轮明月，不由得低头沉思，想起远方的家乡。"
  },
  {
    type: "Shi",
    title: "春晓",
    dynasty: "唐",
    author: "孟浩然",
    content: "春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。",
    translation: "春夜酣睡天亮了也不知道，醒来只听到到处有鸟儿啼叫。想起昨夜里风吹雨打的声音，不知道花儿被吹落了多少。"
  },
  {
    type: "Shi",
    title: "登鹳雀楼",
    dynasty: "唐",
    author: "王之涣",
    content: "白日依山尽，黄河入海流。\n欲穷千里目，更上一层楼。",
    translation: "夕阳依傍着西山慢慢落下，滔滔黄河朝着东海汹涌奔流。若想把千里的风光景物看够，那就要登上更高的一层城楼。"
  },
  {
    type: "Shi",
    title: "望庐山瀑布",
    dynasty: "唐",
    author: "李白",
    content: "日照香炉生紫烟，遥看瀑布挂前川。\n飞流直下三千尺，疑是银河落九天。",
    translation: "太阳照耀香炉峰生出袅袅紫烟，远远望去瀑布像长河悬挂山前。仿佛三千尺水流飞奔直下，莫不是银河从九天垂落山崖间。"
  },
  {
    type: "Shi",
    title: "绝句",
    dynasty: "唐",
    author: "杜甫",
    content: "两个黄鹂鸣翠柳，一行白鹭上青天。\n窗含西岭千秋雪，门泊东吴万里船。",
    translation: "两只黄鹂在翠绿的柳树间鸣叫，一行白鹭飞上了湛蓝的高空。窗户中蕴含着西岭千年的积雪，门前停泊着往来东吴的万里船只。"
  },
  {
    type: "Shi",
    title: "江雪",
    dynasty: "唐",
    author: "柳宗元",
    content: "千山鸟飞绝，万径人踪灭。\n孤舟蓑笠翁，独钓寒江雪。",
    translation: "所有的山上，飞鸟的身影已经绝迹，所有的小路，人的踪迹也没有了。江面孤舟上，一位披戴着蓑笠的老翁，独自在大雪覆盖的寒冷江面上垂钓。"
  },
  {
    type: "Shi",
    title: "游子吟",
    dynasty: "唐",
    author: "孟郊",
    content: "慈母手中线，游子身上衣。\n临行密密缝，意恐迟迟归。\n谁言寸草心，报得三春晖。",
    translation: "慈母用手中的针线，为远行的儿子赶制身上的衣衫。临行前一针针密密地缝缀，怕的是儿子回来得晚衣服破损。有谁敢说，子女像小草那样微弱的孝心，能够报答得了像春晖普泽的慈母恩情呢？"
  },
  {
    type: "Shi",
    title: "相思",
    dynasty: "唐",
    author: "王维",
    content: "红豆生南国，春来发几枝。\n愿君多采撷，此物最相思。",
    translation: "红豆生长在南方，春天来的时候它会发芽生长。希望你多采摘一些，因为这东西最能引起人们的思念之情。"
  },
  {
    type: "Shi",
    title: "咏鹅",
    dynasty: "唐",
    author: "骆宾王",
    content: "鹅鹅鹅，曲项向天歌。\n白毛浮绿水，红掌拨清波。",
    translation: "鹅呀鹅，弯曲着脖子向天歌唱。洁白的羽毛漂浮在碧绿的水面上，红红的脚掌拨动着清清的水波。"
  },
  {
    type: "Shi",
    title: "悯农",
    dynasty: "唐",
    author: "李绅",
    content: "锄禾日当午，汗滴禾下土。\n谁知盘中餐，粒粒皆辛苦。",
    translation: "农民在正午烈日的暴晒下锄禾，汗水从身上滴在禾苗生长的土地上。又有谁知道盘中的饭食，每颗每粒都是农民用辛勤的劳动换来的呢？"
  },
  {
    type: "Shi",
    title: "回乡偶书",
    dynasty: "唐",
    author: "贺知章",
    content: "少小离家老大回，乡音无改鬓毛衰。\n儿童相见不相识，笑问客从何处来。",
    translation: "年少时离开家乡，到了迟暮之年才回来，口音没有改变，鬓角却已斑白。家乡的儿童们看见我，没有一个认识的，笑着问我是从哪里来的。"
  },
  {
    type: "Shi",
    title: "早发白帝城",
    dynasty: "唐",
    author: "李白",
    content: "朝辞白帝彩云间，千里江陵一日还。\n两岸猿声啼不住，轻舟已过万重山。",
    translation: "清晨，朝霞满天，我就要踏上归程。从江陵到白帝城，一日就可到达。两岸猿声，还在耳边不停地啼叫。不知不觉，轻舟已穿过万重青山。"
  },
  {
    type: "Shi",
    title: "送孟浩然之广陵",
    dynasty: "唐",
    author: "李白",
    content: "故人西辞黄鹤楼，烟花三月下扬州。\n孤帆远影碧空尽，唯见长江天际流。",
    translation: "老朋友向我频频挥手，告别了黄鹤楼，在这柳絮如烟、繁花似锦的阳春三月去扬州远游。友人的孤船帆影渐渐地远去，消失在碧空的尽头，只看见长江浩浩荡荡地向天边流去。"
  },
  {
    type: "Shi",
    title: "九月九日忆山东兄弟",
    dynasty: "唐",
    author: "王维",
    content: "独在异乡为异客，每逢佳节倍思亲。\n遥知兄弟登高处，遍插茱萸少一人。",
    translation: "独自在异乡做异乡的客人，每逢佳节就加倍思念亲人。遥想兄弟们今天登高的地方，遍插茱萸时，只少了我一个人。"
  },
  {
    type: "Shi",
    title: "赋得古原草送别",
    dynasty: "唐",
    author: "白居易",
    content: "离离原上草，一岁一枯荣。\n野火烧不尽，春风吹又生。\n远芳侵古道，晴翠接荒城。\n又送王孙去，萋萋满别情。",
    translation: "长在原野上的茂密青草，每年秋冬枯黄春来草色浓。野火无法将它烧尽，春风一吹它又卷土重生。远处的香草侵占了古老的道路，阳光下的绿色连着荒凉的城池。今天要送别朋友了，这繁茂的青草也充满了离别之情。"
  },
  {
    type: "Shi",
    title: "山居秋暝",
    dynasty: "唐",
    author: "王维",
    content: "空山新雨后，天气晚来秋。\n明月松间照，清泉石上流。\n竹喧归浣女，莲动下渔舟。\n随意春芳歇，王孙自可留。",
    translation: "空旷的群山沐浴了一场新雨，夜晚降临使人感到已是初秋。皎皎明月从松隙间洒下清光，清清泉水在山石上淙淙流动。竹林喧响知是洗衣姑娘归来，莲叶轻摇想是上游荡下轻舟。春日的芳菲不妨任随它消歇，秋天的山中王孙自可以久留。"
  },
  {
    type: "Shi",
    title: "春望",
    dynasty: "唐",
    author: "杜甫",
    content: "国破山河在，城春草木深。\n感时花溅泪，恨别鸟惊心。\n烽火连三月，家书抵万金。\n白头搔更短，浑欲不胜簪。",
    translation: "国家支离破碎，只有山河依旧；长安城春日满目凄凉，到处草木荒深。感伤国事，不禁涕泪四溅，鸟鸣惊心，徒增离愁别恨。连绵的战火已经延续了半年多，家书难得，一封抵得上万两黄金。愁绪缠绕，白发愈搔愈短，简直插不上发簪。"
  },
  {
    type: "Shi",
    title: "清明",
    dynasty: "唐",
    author: "杜牧",
    content: "清明时节雨纷纷，路上行人欲断魂。\n借问酒家何处有，牧童遥指杏花村。",
    translation: "江南清明时节细雨纷纷飘洒，路上羁旅行人个个落魄断魂。借问当地之人何处买酒浇愁？牧童笑而不答遥指杏花山村。"
  },
  {
    type: "Shi",
    title: "七步诗",
    dynasty: "魏晋",
    author: "曹植",
    content: "煮豆燃豆萁，豆在釜中泣。\n本是同根生，相煎何太急？",
    translation: "锅里煮着豆子，豆秸在锅底下燃烧，豆子在锅里面哭泣。豆子和豆秸本来是同一条根上生长出来的，豆秸怎能这样急迫地煎熬豆子呢？"
  },
  {
    type: "Shi",
    title: "示儿",
    dynasty: "宋",
    author: "陆游",
    content: "死去元知万事空，但悲不见九州同。\n王师北定中原日，家祭无忘告乃翁。",
    translation: "我本来就知道，当我死后，人间的一切就都和我无关了；但唯一使我痛心的，就是我没能亲眼看到祖国的统一。因此，当大宋军队收复了中原失地的那一天到来之时，你们举行家祭，千万别忘把这好消息告诉你们的父亲！"
  },
  {
    type: "Ci",
    title: "水调歌头·明月几时有",
    dynasty: "宋",
    author: "苏轼",
    content: "丙辰中秋，欢饮达旦，大醉，作此篇，兼怀子由。\n明月几时有？把酒问青天。不知天上宫阙，今夕是何年。我欲乘风归去，又恐琼楼玉宇，高处不胜寒。起舞弄清影，何似在人间。\n转朱阁，低绮户，照无眠。不应有恨，何事长向别时圆？人有悲欢离合，月有阴晴圆缺，此事古难全。但愿人长久，千里共婵娟。",
    translation: "丙辰年的中秋节，高兴地喝酒直到第二天早晨，喝到大醉，写了这首词，同时思念弟弟子由。\n明月从什么时候才开始出现的？我端起酒杯遥问苍天。不知道在天上的宫殿，何年何月。我想要乘御清风回到天上，又恐怕在美玉砌成的楼宇，高高在上，承受不了寒冷。翩翩起舞玩赏着月下清影，哪像是在人间。\n月儿转过朱红色的楼阁，低低地挂在雕花的窗户上，照着没有睡意的自己。明月不该对人们有什么怨恨吧，为什么偏在人们离别时才圆呢？人有悲欢离合的变迁，月有阴晴圆缺的转换，这种事自古来难以周全。只希望这世上所有人的亲人能平安健康，即便相隔千里，也能共享这美好的月光。"
  },
  {
    type: "Ci",
    title: "虞美人·春花秋月何时了",
    dynasty: "五代",
    author: "李煜",
    content: "春花秋月何时了？往事知多少。小楼昨夜又东风，故国不堪回首月明中。\n雕栏玉砌应犹在，只是朱颜改。问君能有几多愁？恰似一江春水向东流。",
    translation: "这年的时光什么时候才能结束，往事知道有多少！昨夜小楼上又吹来了春风，在这皓月当空的夜晚，怎承受得了回忆故国的伤痛。\n精雕细刻的栏杆、玉石砌成的台阶应该还在，只是所怀念的人已衰老。要问我心中有多少哀愁，就像这不尽的滔滔春水滚滚东流。"
  },
  {
    type: "Ci",
    title: "满江红·写怀",
    dynasty: "宋",
    author: "岳飞",
    content: "怒发冲冠，凭栏处、潇潇雨歇。抬望眼、仰天长啸，壮怀激烈。三十功名尘与土，八千里路云和月。莫等闲、白了少年头，空悲切。\n靖康耻，犹未雪。臣子恨，何时灭。驾长车，踏破贺兰山缺。壮志饥餐胡虏肉，笑谈渴饮匈奴血。待从头、收拾旧山河，朝天阙。",
    translation: "我怒发冲冠，独自登高凭栏，一阵急骤的潇潇雨歇。抬头远望，我禁不住仰天长啸，一片报国之心充满心怀。三十多年来虽已建立一些功名，但如同尘土微不足道，南北转战八千里，经过多少风云人生。好男儿，要抓紧时间为国建功立业，不要空空将青春消磨，等白了少年头，悔恨悲切。\n靖康之变的耻辱，至今仍然没有被雪洗。作为国家臣子的愤恨，何时才能泯灭！我要驾着战车向北飞驰，踏破那匈奴占据的贺兰山缺。我满怀壮志，恨不得吃敌人的肉，谈笑渴了喝匈奴的血。待我重新收复旧日山河，再带着捷报向国家报告胜利的消息！"
  },
  {
    type: "Ci",
    title: "念奴娇·赤壁怀古",
    dynasty: "宋",
    author: "苏轼",
    content: "大江东去，浪淘尽，千古风流人物。故垒西边，人道是，三国周郎赤壁。乱石穿空，惊涛拍岸，卷起千堆雪。江山如画，一时多少豪杰。\n遥想公瑾当年，小乔初嫁了，雄姿英发。羽扇纶巾，谈笑间，樯橹灰飞烟灭。故国神游，多情应笑我，早生华发。人生如梦，一尊还酹江月。",
    translation: "长江朝东流去，千百年来，所有才华横溢的英雄豪杰，都被长江滚滚的波浪冲洗掉了。那旧营垒的西边，人们说那就是三国周瑜大败曹操的赤壁。陡峭不平的石壁插入天空，惊人的巨浪拍打着江岸，卷起千堆雪白的浪花。江山如画，一时间多少英雄豪杰。\n遥想当年的周瑜春风得意，绝代佳人小乔刚嫁给他，他英姿奋发豪气满怀。手摇羽扇头戴纶巾，谈笑之间，强敌的战船烧得灰飞烟灭。我今日神游当年的战地，可笑我多情善感，过早地生出白发。人生犹如一场梦，且洒一杯酒祭奠江上的明月。"
  },
  {
    type: "Ci",
    title: "声声慢·寻寻觅觅",
    dynasty: "宋",
    author: "李清照",
    content: "寻寻觅觅，冷冷清清，凄凄惨惨戚戚。乍暖还寒时候，最难将息。三杯两盏淡酒，怎敌他、晚来风急？雁过也，正伤心，却是旧时相识。\n满地黄花堆积。憔悴损，如今有谁堪摘？守着窗儿，独自怎生得黑？梧桐更兼细雨，到黄昏、点点滴滴。这次第，怎一个愁字了得！",
    translation: "苦苦地寻寻觅觅，却只见冷冷清清，怎不让人凄惨悲戚。乍暖还寒的时节，最难保养休息。喝三杯两盏淡酒，怎能抵得住早晨的急风？一行大雁从眼前飞过，更让人伤心，因为都是旧日的相识。\n园中菊花堆积满地，已经憔悴不堪，如今还有谁来采摘？守着窗儿，独自一人怎能熬到天黑？梧桐叶上细雨淋漓，到黄昏时分，还是点点滴滴。这般情景，怎么能用一个“愁”字了结！"
  },
  {
    type: "Ci",
    title: "天净沙·秋思",
    dynasty: "元",
    author: "马致远",
    content: "枯藤老树昏鸦，小桥流水人家，古道西风瘦马。\n夕阳西下，断肠人在天涯。",
    translation: "枯萎的藤蔓，缠绕着古树，黄昏时分的乌鸦飞回树上栖息。小桥下，流水潺潺，旁边有几户人家。在古老荒凉的道路上，秋风萧瑟，一匹疲惫的瘦马驮着游子前行。\n夕阳向西缓缓落下，极度忧伤的旅人还在天涯漂泊。"
  }
];

// --- Icons ---
const PrinterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 6 2 18 2 18 9"></polyline>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
    <rect x="6" y="14" width="12" height="8"></rect>
  </svg>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const LoadingSpinner = () => (
  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-stone-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>
);

// --- Components ---

const App = () => {
  const [query, setQuery] = useState('');
  const [poem, setPoem] = useState<Poem | null>(null);
  const [candidates, setCandidates] = useState<Poem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'local' | 'api' | null>(null);

  // Load default poem
  useEffect(() => {
    setPoem(LOCAL_POEMS[0]);
    setCandidates(LOCAL_POEMS.slice(0, 5));
    setDataSource('local');
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setCandidates([]);
    setDataSource(null);

    // 1. Optimized Local Search (Server-side simulation)
    const normalizedQuery = query.trim().toLowerCase();
    const localMatches = LOCAL_POEMS.filter(p => 
      p.title.includes(normalizedQuery) || 
      p.author.includes(normalizedQuery) || 
      p.content.includes(normalizedQuery)
    );

    if (localMatches.length > 0) {
      setCandidates(localMatches);
      setPoem(localMatches[0]);
      setDataSource('local');
      setLoading(false);
      return;
    }

    // 2. Fallback to Gemini API if not found locally
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Find up to 5 Chinese poems matching: "${query}". 
        
        Return a JSON ARRAY of objects. Each object must contain:
        - type: "Shi" (for poetry/gushi) or "Ci" (for ci poetry).
        - title: string
        - dynasty: string
        - author: string
        - content: string. 
          CRITICAL FORMATTING RULES FOR 'content':
          1. If type is "Shi": STRICTLY format as two verses per line (一行两句) to form a couplet. Example: "床前明月光，疑是地上霜。\n举头望明月，低头思故乡。"
          2. If type is "Ci": Format as a continuous paragraph. Do NOT use newlines for every phrase.
        - translation: Modern Chinese translation.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "Genre: 'Shi' or 'Ci'" },
                title: { type: Type.STRING },
                dynasty: { type: Type.STRING },
                author: { type: Type.STRING },
                content: { type: Type.STRING, description: "Formatted poem verses." },
                translation: { type: Type.STRING, description: "Modern Chinese translation." }
              },
              required: ["type", "title", "dynasty", "author", "content", "translation"]
            }
          }
        }
      });

      const text = response.text;
      if (text) {
        const results = JSON.parse(text) as Poem[];
        if (results && results.length > 0) {
          setCandidates(results);
          setPoem(results[0]);
          setDataSource('api');
        } else {
          setError("未找到相关诗词，请尝试其他关键词。");
        }
      } else {
        setError("未找到相关诗词，请尝试其他关键词。");
      }
    } catch (err) {
      console.error(err);
      setError("搜索出错，请检查网络或稍后重试。");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const selectPoem = (p: Poem) => {
    setPoem(p);
  };

  return (
    <div className="min-h-screen flex flex-col items-center">
      {/* Navbar / Header - Hidden on Print */}
      <header className="w-full bg-stone-800 text-stone-100 py-4 px-6 shadow-md no-print flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-stone-100 text-stone-800 rounded-sm flex items-center justify-center font-calligraphy text-xl">墨</div>
          <h1 className="text-xl font-serif tracking-widest">墨韵 · MoYun</h1>
        </div>
        <div className="text-xs text-stone-400 font-sans">古诗词排版打印工具</div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar: Controls & Results - Hidden on Print */}
        <div className="w-full md:w-1/3 lg:w-1/4 flex flex-col gap-6 no-print h-full">
          
          {/* Search Box */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
            <h2 className="text-lg font-serif mb-4 text-stone-700">寻诗</h2>
            <form onSubmit={handleSearch} className="flex flex-col gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入诗名、作者或名句..."
                className="w-full border border-stone-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-stone-500 font-serif bg-stone-50"
              />
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-stone-800 hover:bg-stone-700 text-white font-serif py-2 rounded transition-colors flex items-center justify-center gap-2"
              >
                {loading ? <LoadingSpinner /> : <SearchIcon />}
                {loading ? '吟咏中...' : '搜索'}
              </button>
            </form>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            {dataSource === 'local' && !loading && (
              <p className="text-green-600 text-xs mt-2 flex items-center gap-1">
                 ✓ 已从本地文库加载 (极速)
              </p>
            )}
             {dataSource === 'api' && !loading && (
              <p className="text-blue-600 text-xs mt-2 flex items-center gap-1">
                 ☁ 已从云端获取
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
             <h2 className="text-lg font-serif mb-4 text-stone-700">操作</h2>
             <button 
                onClick={handlePrint}
                disabled={!poem}
                className="w-full border-2 border-stone-800 text-stone-800 hover:bg-stone-100 font-serif py-2 rounded transition-colors flex items-center justify-center gap-2"
              >
                <PrinterIcon />
                打印 (A4)
              </button>
          </div>

          {/* Search Results List */}
          {candidates.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200 flex-1 overflow-hidden flex flex-col">
              <h2 className="text-lg font-serif mb-4 text-stone-700">搜索结果</h2>
              <ul className="space-y-2 overflow-y-auto pr-1">
                {candidates.map((p, idx) => {
                  const isSelected = poem === p;
                  return (
                    <li 
                      key={idx} 
                      onClick={() => selectPoem(p)}
                      className={`cursor-pointer p-3 rounded transition-all border border-transparent flex items-center justify-between group
                        ${isSelected 
                          ? 'bg-stone-100 border-stone-300 shadow-inner' 
                          : 'hover:bg-stone-50 hover:border-stone-200'}`}
                    >
                      <div className="overflow-hidden">
                        <div className={`font-bold font-serif truncate ${isSelected ? 'text-stone-900' : 'text-stone-700'}`}>
                          {p.title}
                        </div>
                        <div className="text-xs text-stone-500 truncate">
                          [{p.dynasty}] {p.author}
                        </div>
                      </div>
                      {isSelected && <div className="text-stone-400"><ChevronRightIcon /></div>}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Right Content: A4 Preview */}
        <div className="flex-1 flex justify-center bg-stone-200/50 p-4 md:p-8 rounded-xl overflow-auto no-print-bg">
          {poem ? (
            <div className="a4-page bg-white shadow-2xl relative">
              {/* Decorative Border */}
              <div className="absolute inset-0 m-4 border-2 border-stone-800 pointer-events-none"></div>
              <div className="absolute inset-0 m-5 border border-stone-300 pointer-events-none"></div>

              {/* Content Container */}
              <div className="h-full flex flex-col px-16 py-20 text-center">
                
                {/* Header Section: Title, Dynasty, Author */}
                <div className="mb-12">
                  <h1 className="text-5xl font-calligraphy text-stone-900 mb-6 leading-relaxed">
                    {poem.title}
                  </h1>
                  <div className="flex justify-center items-center gap-3 text-xl font-serif text-stone-600">
                    <span className="px-2 py-0.5 border border-stone-300 rounded text-sm bg-stone-50">
                      {poem.dynasty}
                    </span>
                    <span className="tracking-widest font-medium">
                      {poem.author}
                    </span>
                  </div>
                </div>

                {/* Poem Content */}
                <div className="mb-16 flex-1 flex items-center justify-center">
                   {poem.type === 'Ci' ? (
                     <div className="w-full px-4 md:px-12 text-left">
                       {poem.content.split('\n').map((para, i) => (
                         <p key={i} className="text-2xl md:text-3xl font-serif text-stone-800 leading-loose tracking-widest indent-[2em] text-justify mb-4 last:mb-0">
                           {para}
                         </p>
                       ))}
                     </div>
                   ) : (
                     <div className="text-3xl font-serif text-stone-800 leading-loose tracking-widest whitespace-pre-wrap text-center">
                       {/* Ensure "Shi" is rendered carefully to respect newlines */}
                       {poem.content}
                     </div>
                   )}
                </div>

                {/* Divider */}
                <div className="w-16 h-1 bg-stone-200 mx-auto mb-10 rounded-full"></div>

                {/* Translation Section */}
                <div className="text-left bg-stone-50 p-8 rounded-lg border border-stone-100 mb-auto">
                  <h3 className="text-lg font-bold text-stone-400 mb-3 uppercase tracking-widest font-sans border-b border-stone-200 pb-2">
                    译文
                  </h3>
                  <p className="text-stone-700 font-serif text-lg leading-loose text-justify">
                    {poem.translation}
                  </p>
                </div>

                {/* Footer Brand */}
                <div className="mt-12 text-center">
                  <div className="text-stone-300 text-xs tracking-[0.5em] font-serif uppercase">MoYun Printer</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-stone-400 font-serif">
              请搜索一首诗词开始...
            </div>
          )}
        </div>
      </main>

      <style>{`
        /* A4 Paper Dimensions */
        .a4-page {
          width: 210mm;
          min-height: 297mm;
          margin: 0 auto;
          box-sizing: border-box;
          background-color: white;
        }

        /* Responsive scaling for preview on smaller screens */
        @media (max-width: 1000px) {
            .a4-page {
                transform: scale(0.7);
                transform-origin: top center;
                margin-bottom: -30%; 
            }
        }
        @media (max-width: 600px) {
            .a4-page {
                transform: scale(0.45);
                transform-origin: top center;
                 margin-bottom: -150%; 
            }
        }

        /* Print Styles */
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            background-color: white;
            padding: 0;
            margin: 0;
          }
          .no-print {
            display: none !important;
          }
          .no-print-bg {
            background: none !important;
            padding: 0 !important;
            margin: 0 !important;
            border-radius: 0 !important;
            overflow: visible !important;
            display: block !important;
            width: 100% !important;
            height: 100% !important;
          }
          .a4-page {
            width: 100%;
            height: 100%;
            box-shadow: none !important;
            margin: 0 !important;
            transform: none !important;
            page-break-after: always;
          }
          /* Ensure colors print correctly */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);