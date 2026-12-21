/* 三美译诗诊断台 — 内置语料与基准标注
 * 每首诗包含：原文、押韵字、韵部、核心意象（中英词族）、示例译文
 * 意象词族用于「意美」核对；韵部/韵脚用于「音美」判定
 */

const POEMS = [
  {
    id: 'jingyesi',
    title: '静夜思',
    author: '李白',
    dynasty: '唐',
    lines: ['床前明月光', '疑是地上霜', '举头望明月', '低头思故乡'],
    rhymeChars: ['光', '霜', '乡'],
    rhymeGroup: 'ang（光 / 霜 / 乡）',
    note: '一、二、四句押 ang 韵；「疑」字带出恍惚错觉，是意美关键。',
    images: [
      { cn: '明月', en: ['moon', 'moonlight', 'bright moon', 'lunar'], hint: 'moon / moonlight' },
      { cn: '霜', en: ['frost', 'hoar frost', 'hoarfrost'], hint: 'frost' },
      { cn: '举头 / 低头', en: ['raise', 'lift', 'bow', 'lower', 'head'], hint: 'raise / bow the head' },
      { cn: '故乡', en: ['hometown', 'home', 'homeland', 'native place', 'native land'], hint: 'hometown / home' }
    ],
    sample: 'Before my bed the moonlight gleams,\nI wonder if the ground is white with light.\nI lift my head and gaze at the moon,\nThen bow and think of home tonight.'
  },
  {
    id: 'denggque',
    title: '登鹳雀楼',
    author: '王之涣',
    dynasty: '唐',
    lines: ['白日依山尽', '黄河入海流', '欲穷千里目', '更上一层楼'],
    rhymeChars: ['流', '楼'],
    rhymeGroup: 'ou（流 / 楼）',
    note: '二、四句押 ou 韵；「千里目」是夸张意象，非实指一千英里。',
    images: [
      { cn: '白日', en: ['sun', 'white sun', 'sunset', 'bright sun'], hint: 'the sun' },
      { cn: '山', en: ['hill', 'hills', 'mountain', 'mountains'], hint: 'mountain / hills' },
      { cn: '黄河', en: ['yellow river', 'the yellow river'], hint: 'the Yellow River' },
      { cn: '海', en: ['sea', 'ocean'], hint: 'the sea' },
      { cn: '千里目', en: ['thousand mile', 'far sight', 'vision', 'far view', 'wide view'], hint: 'a far-reaching view' },
      { cn: '楼', en: ['tower', 'storey', 'story', 'floor'], hint: 'tower / storey' }
    ],
    sample: 'The sun goes down behind the hills,\nThe Yellow River flows to the sea.\nIf you want to see a thousand miles,\nJust climb a storey higher to see.'
  },
  {
    id: 'chunxiao',
    title: '春晓',
    author: '孟浩然',
    dynasty: '唐',
    lines: ['春眠不觉晓', '处处闻啼鸟', '夜来风雨声', '花落知多少'],
    rhymeChars: ['晓', '鸟', '少'],
    rhymeGroup: 'ao（晓 / 鸟 / 少）',
    note: '一、二、四句押 ao 韵；「不觉晓」写酣睡之沉，非「不知道早晨」。',
    images: [
      { cn: '春眠', en: ['spring sleep', 'sleeping in spring', 'spring slumber'], hint: 'spring sleep' },
      { cn: '晓', en: ['dawn', 'daybreak', 'morning'], hint: 'dawn / daybreak' },
      { cn: '啼鸟', en: ['bird', 'birds', 'singing birds', 'birds chirping'], hint: 'singing birds' },
      { cn: '风雨声', en: ['wind', 'rain', 'wind and rain'], hint: 'wind and rain' },
      { cn: '落花', en: ['fallen flowers', 'falling flowers', 'blossoms', 'petals'], hint: 'fallen flowers' }
    ],
    sample: 'In spring I sleep, unaware of dawn,\nEverywhere the birds are singing.\nLast night the wind and rain came through,\nWho knows how many flowers fell.'
  },
  {
    id: 'jiangxue',
    title: '江雪',
    author: '柳宗元',
    dynasty: '唐',
    lines: ['千山鸟飞绝', '万径人踪灭', '孤舟蓑笠翁', '独钓寒江雪'],
    rhymeChars: ['绝', '灭', '雪'],
    rhymeGroup: 'ue（绝 / 灭 / 雪）',
    note: '一、二、四句押入声韵；「千山 / 万径」极写空阔，以衬「独钓」之孤。',
    images: [
      { cn: '千山', en: ['thousand mountains', 'many mountains', 'mountains'], hint: 'a thousand mountains' },
      { cn: '鸟飞绝', en: ['no birds', 'birds have flown', 'birds gone'], hint: 'no birds in flight' },
      { cn: '孤舟', en: ['lonely boat', 'lone boat', 'solitary boat'], hint: 'a lonely boat' },
      { cn: '蓑笠翁', en: ['straw cloak', 'rain cape', 'old man', 'fisherman'], hint: 'an old fisherman in straw cape' },
      { cn: '寒江雪', en: ['cold river', 'snow', 'snowy river'], hint: 'cold river snow' }
    ],
    sample: 'A thousand mountains, no birds in flight,\nTen thousand paths, no human trace.\nA lonely boat, some straw cloak and rain,\nOne fishing in the cold snow river.'
  },
  {
    id: 'xiangsi',
    title: '相思',
    author: '王维',
    dynasty: '唐',
    lines: ['红豆生南国', '春来发几枝', '愿君多采撷', '此物最相思'],
    rhymeChars: ['枝', '思'],
    rhymeGroup: 'i（枝 / 思）',
    note: '二、四句押 i 韵；「红豆」又名相思子，是情感的核心意象。',
    images: [
      { cn: '红豆', en: ['red beans', 'red bean', 'love beans'], hint: 'red beans' },
      { cn: '南国', en: ['southern land', 'the south'], hint: 'the southern land' },
      { cn: '春', en: ['spring'], hint: 'spring' },
      { cn: '采撷', en: ['gather', 'pick', 'pluck', 'collect'], hint: 'gather / pluck' },
      { cn: '相思', en: ['longing', 'yearning', 'missing', 'love'], hint: 'longing / yearning' }
    ],
    sample: 'Red beans grow in the southern land,\nIn spring they sprout a few new branches.\nGather them, my friend, if you may,\nThey best embody love that stays.'
  },
  {
    id: 'luzhai',
    title: '鹿柴',
    author: '王维',
    dynasty: '唐',
    lines: ['空山不见人', '但闻人语响', '返景入深林', '复照青苔上'],
    rhymeChars: ['响', '上'],
    rhymeGroup: 'ang（响 / 上）',
    note: '二、四句押 ang 韵；以人语反衬空山，是「以动衬静」的意美笔法。',
    images: [
      { cn: '空山', en: ['empty mountain', 'silent mountain', 'lonely mountain'], hint: 'empty mountain' },
      { cn: '人语响', en: ['human voice', 'voices', 'echo', 'sound of people'], hint: 'echoing voices' },
      { cn: '返景', en: ['returning light', 'sunset glow', 'reflected light', 'evening light'], hint: 'returning light' },
      { cn: '深林', en: ['deep forest', 'woods', 'forest'], hint: 'deep forest' },
      { cn: '青苔', en: ['green moss', 'moss'], hint: 'green moss' }
    ],
    sample: 'Empty mountain, no one in sight,\nOnly human voices echo.\nReturning light enters the deep woods,\nAnd shines again on the green moss.'
  },
  {
    id: 'lushan',
    title: '望庐山瀑布',
    author: '李白',
    dynasty: '唐',
    lines: ['日照香炉生紫烟', '遥看瀑布挂前川', '飞流直下三千尺', '疑是银河落九天'],
    rhymeChars: ['烟', '川', '天'],
    rhymeGroup: 'an（烟 / 川 / 天）',
    note: '一、二、四句押 an 韵；「疑是银河落九天」以想象夸张收束。',
    images: [
      { cn: '香炉', en: ['incense burner', 'incense burner peak'], hint: 'Incense Burner Peak' },
      { cn: '紫烟', en: ['purple mist', 'purple smoke', 'violet haze'], hint: 'purple mist' },
      { cn: '瀑布', en: ['waterfall', 'cataract', 'falls'], hint: 'waterfall' },
      { cn: '飞流', en: ['flying stream', 'dashing stream', 'torrent'], hint: 'flying torrent' },
      { cn: '银河', en: ['milky way', 'silver river', 'galaxy'], hint: 'the Milky Way' },
      { cn: '九天', en: ['ninth heaven', 'highest heaven'], hint: 'the ninth heaven' }
    ],
    sample: 'The sun lights the incense burner, purple mist arises,\nA waterfall hangs before the river from afar.\nThe flying stream drops three thousand feet,\nAs if the Milky Way fell from the ninth heaven.'
  },
  {
    id: 'jueju',
    title: '绝句',
    author: '杜甫',
    dynasty: '唐',
    lines: ['两个黄鹂鸣翠柳', '一行白鹭上青天', '窗含西岭千秋雪', '门泊东吴万里船'],
    rhymeChars: ['天', '船'],
    rhymeGroup: 'an（天 / 船）',
    note: '二、四句押 an 韵；四句四景，对仗工整，「含」「泊」二字最见炼字。',
    images: [
      { cn: '黄鹂', en: ['yellow oriole', 'orioles', 'oriole'], hint: 'yellow orioles' },
      { cn: '翠柳', en: ['green willow', 'willows', 'green willows'], hint: 'green willows' },
      { cn: '白鹭', en: ['white egret', 'egrets', 'egret'], hint: 'white egrets' },
      { cn: '青天', en: ['blue sky', 'clear sky', 'sky'], hint: 'the blue sky' },
      { cn: '千秋雪', en: ['thousand autumn snow', 'eternal snow', 'snow'], hint: 'age-old snow' },
      { cn: '万里船', en: ['long journey ships', 'boats', 'ships', 'vessels'], hint: 'far-travelled ships' }
    ],
    sample: 'Two yellow orioles sing in green willows,\nA line of white egrets rises to the blue sky.\nThe window holds the western ridge snow,\nThe gate moors ships from the far east.'
  },
  {
    id: 'fengqiao',
    title: '枫桥夜泊',
    author: '张继',
    dynasty: '唐',
    lines: ['月落乌啼霜满天', '江枫渔火对愁眠', '姑苏城外寒山寺', '夜半钟声到客船'],
    rhymeChars: ['天', '眠', '船'],
    rhymeGroup: 'an（天 / 眠 / 船）',
    note: '一、二、四句押 an 韵；「愁眠」为诗眼，钟声到船是愁的回响。',
    images: [
      { cn: '月落', en: ['moon sets', 'setting moon', 'moon goes down'], hint: 'the moon sets' },
      { cn: '乌啼', en: ['crow crows', 'crows crying', 'raven'], hint: 'crows crying' },
      { cn: '霜满天', en: ['frost fills the sky', 'frosty sky', 'frost'], hint: 'frost fills the sky' },
      { cn: '江枫', en: ['river maples', 'maples'], hint: 'river maples' },
      { cn: '渔火', en: ['fishing fire', 'fisherman lamp', 'fishing lights'], hint: 'fishing fires' },
      { cn: '钟声', en: ['bell', 'bell tolls', 'midnight bell'], hint: 'the midnight bell' },
      { cn: '客船', en: ['guest boat', 'passenger boat', 'traveller boat'], hint: 'the traveller boat' }
    ],
    sample: 'The moon sets, crows cry, frost fills the sky,\nRiver maples and fishing fires face my sleepless sorrow.\nOutside Gusu city, the Cold Mountain Temple,\nAt midnight the bell reaches the guest boat.'
  },
  {
    id: 'cao',
    title: '赋得古原草送别',
    author: '白居易',
    dynasty: '唐',
    lines: ['离离原上草', '一岁一枯荣', '野火烧不尽', '春风吹又生'],
    rhymeChars: ['荣', '生'],
    rhymeGroup: 'eng（荣 / 生）',
    note: '二、四句押 eng 韵；「烧不尽 / 吹又生」写生命韧力，是千古名句。',
    images: [
      { cn: '原上草', en: ['grass on the plain', 'wild grass', 'grass'], hint: 'grass on the plain' },
      { cn: '离离', en: ['lush', 'thick', 'dense'], hint: 'lush and thick' },
      { cn: '枯荣', en: ['wither and flourish', 'wither', 'flourish'], hint: 'wither and flourish' },
      { cn: '野火', en: ['wildfire', 'prairie fire', 'fire'], hint: 'wildfire' },
      { cn: '春风', en: ['spring wind', 'spring breeze'], hint: 'the spring wind' }
    ],
    sample: 'Lush grass grows on the ancient plain,\nIt withers and flourishes each year.\nWildfire cannot burn it all away,\nThe spring wind blows and it grows again.'
  }
];

/* 英文韵脚候选词库：按韵基（行尾元音及后续）分组，用于「补救」建议 */
const RHYME_BANK = {
  ow: ['glow', 'flow', 'bestow', 'show', 'grow', 'know', 'snow', 'slow'],
  ain: ['rain', 'plain', 'main', 'gain', 'chain', 'again', 'remain'],
  an: ['land', 'stand', 'hand', 'grand', 'sand', 'band', 'command'],
  ea: ['sea', 'free', 'tree', 'see', 'be', 'agree', 'degree'],
  ay: ['day', 'way', 'say', 'may', 'gray', 'stay', 'away'],
  ing: ['spring', 'sing', 'ring', 'bring', 'king', 'thing', 'wing'],
  oon: ['moon', 'soon', 'noon', 'June', 'tune', 'spoon'],
  ore: ['more', 'before', 'shore', 'door', 'floor', 'store', 'wore'],
  ight: ['sight', 'height', 'night', 'light', 'bright', 'flight', 'might'],
  old: ['old', 'cold', 'gold', 'hold', 'bold', 'fold'],
  ear: ['year', 'near', 'clear', 'dear', 'fear', 'tear'],
  est: ['east', 'least', 'feast', 'beast', 'priest'],
  own: ['down', 'town', 'crown', 'shore', 'known', 'shown'],
  ide: ['wide', 'side', 'tide', 'pride', 'guide', 'hide'],
  art: ['heart', 'part', 'start', 'art', 'smart', 'apart']
};

/* 停用词：不计入意象匹配，避免误命中 */
const STOP_WORDS = ['the', 'a', 'an', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'for', 'with', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'it', 'its', 'this', 'that', 'i', 'you', 'he', 'she', 'we', 'they', 'my', 'your', 'his', 'her', 'our', 'their', 'as', 'if', 'so', 'not', 'no', 'upon', 'by', 'into', 'over', 'under', 'then', 'just', 'all', 'one', 'two', 'some'];
