// 预设熟人圈趣味贴纸印章（无需上传图片即可直接盖章，同时支持用户上传自定义图片表情包）
export const PRESET_STICKERS = [
  { code: 'zhacai', emoji: '🥢', label: '电子榨菜', bg: '#FEF3C7', text: '#92400E' },
  { code: 'fengshen', emoji: '👑', label: '封神之作', bg: '#DCFCE7', text: '#166534' },
  { code: 'zhiyu', emoji: '🌧️', label: '深夜致郁', bg: '#E0E7FF', text: '#3730A3' },
  { code: 'ejiao', emoji: '🪿', label: '笑出鹅叫', bg: '#FCE7F3', text: '#9D174D' },
  { code: 'houjin', emoji: '🥃', label: '后劲太大', bg: '#F3E8FF', text: '#6B21A8' },
  { code: 'kuaitao', emoji: '🏃', label: '快逃排雷', bg: '#FEE2E2', text: '#991B1B' },
  { code: 'yuanzhong', emoji: '🤡', label: '大冤种看完', bg: '#FFEDD5', text: '#9A3412' },
  { code: 'chi_anli', emoji: '🥣', label: '干了这碗安利', bg: '#CCFBF1', text: '#115E59' }
];

export function createSeedDatabase() {
  return {
    meta: {
      clubName: '友邻小馆',
      clubSubtitle: '只属于我们几个人的书影音播客小角落',
      inviteCode: 'FRIENDS',
      isDemoSeeded: true,
      createdAt: '2026-12-01T08:00:00.000Z'
    },
    users: [
      {
        id: 'u_me',
        nickname: '小馆主',
        pin: '1234',
        avatarUrl: '',
        avatarColor: '#2E6F4E',
        bio: '偏爱悬疑剧、无限流小说与深夜播客',
        isAdmin: true,
        createdAt: '2026-12-01T08:00:00.000Z'
      },
      {
        id: 'u_ali',
        nickname: '阿梨',
        pin: '1234',
        avatarUrl: '',
        avatarColor: '#C26D53',
        bio: '晋江十级学者 · 甜宠与群像爱好者',
        isAdmin: false,
        createdAt: '2026-12-02T10:20:00.000Z'
      },
      {
        id: 'u_xiaolin',
        nickname: '小林',
        pin: '1234',
        avatarUrl: '',
        avatarColor: '#4A6B82',
        bio: '电影院常驻人口，毒舌扫雷先锋',
        isAdmin: false,
        createdAt: '2026-12-03T14:15:00.000Z'
      },
      {
        id: 'u_maimai',
        nickname: '麦麦',
        pin: '1234',
        avatarUrl: '',
        avatarColor: '#8C6239',
        bio: '通勤播客重度依赖 · 下饭综艺收集器',
        isAdmin: false,
        createdAt: '2026-12-04T19:00:00.000Z'
      }
    ],
    customStickers: [],
    mediaItems: [
      {
        id: 'm_manchang',
        category: 'tv',
        title: '漫长的季节',
        coverUrl: '',
        paletteIndex: 0,
        genres: ['悬疑', '家庭', '时代群像'],
        regionLanguage: '中国大陆 · 东北话/国语',
        releaseYear: 2023,
        creator: '辛爽 / 范伟、秦昊、陈明昊',
        summary: '出租车司机王响与妹夫龚彪、老刑警马德胜跨越十八年追查碎尸悬案，在秋天的玉米地里回望命运的列车。',
        externalSource: 'seed',
        externalId: 'seed_tv_1',
        createdBy: 'u_me',
        createdAt: '2026-12-05T12:00:00.000Z'
      },
      {
        id: 'm_haodongxi',
        category: 'movie',
        title: '好东西',
        coverUrl: '',
        paletteIndex: 1,
        genres: ['剧情', '喜剧', '都市女性'],
        regionLanguage: '中国大陆 · 国语/沪语',
        releaseYear: 2024,
        creator: '邵艺辉 / 宋佳、钟楚曦、曾慕梅',
        summary: '单亲妈妈王铁梅与邻居小叶、女儿王茉莉在上海弄堂里的轻盈日常，把沉重议题拍成了灵动松弛的喜剧。',
        externalSource: 'seed',
        externalId: 'seed_movie_1',
        createdBy: 'u_ali',
        createdAt: '2026-12-08T20:10:00.000Z'
      },
      {
        id: 'm_shiri',
        category: 'novel',
        title: '十日终焉',
        coverUrl: '',
        paletteIndex: 2,
        genres: ['无限流', '智斗悬疑', '群像'],
        regionLanguage: '中国大陆 · 中文网文',
        releaseYear: 2023,
        creator: '杀虫队队员（番茄小说）',
        summary: '被困在每十日轮回重启一次的“终焉之地”，众人必须在十二生肖设计的生死游戏中寻找记忆与真相。',
        externalSource: 'ai_parsed',
        externalId: 'seed_novel_1',
        createdBy: 'u_ali',
        createdAt: '2026-12-12T22:30:00.000Z'
      },
      {
        id: 'm_suijibodong',
        category: 'podcast',
        title: '随机波动 StochasticVolatility',
        coverUrl: '',
        paletteIndex: 3,
        genres: ['文化评论', '女性视角', '社会观察'],
        regionLanguage: '中国大陆 · 中文播客',
        releaseYear: 2020,
        creator: '傅适野、张之琪、冷建国',
        summary: '三位媒体人发起的泛文化播客，在日常经验与公共议题之间保持敏锐又温柔的对话。',
        externalSource: 'itunes',
        externalId: 'seed_podcast_1',
        createdBy: 'u_maimai',
        createdAt: '2026-12-15T09:00:00.000Z'
      },
      {
        id: 'm_xiju',
        category: 'variety',
        title: '喜人奇妙夜',
        coverUrl: '',
        paletteIndex: 4,
        genres: ['Sketch喜剧', '舞台竞演', '下饭综艺'],
        regionLanguage: '中国大陆 · 国语',
        releaseYear: 2024,
        creator: '腾讯视频喜剧团队',
        summary: '一众青年喜剧演员用密集的脑洞 Sketch 解构职场、熬夜与当代精神状态，极度适合干饭配菜。',
        externalSource: 'seed',
        externalId: 'seed_variety_1',
        createdBy: 'u_maimai',
        createdAt: '2026-12-18T19:40:00.000Z'
      },
      {
        id: 'm_mouxuan',
        category: 'movie',
        title: '午夜迷雾（争议试水片）',
        coverUrl: '',
        paletteIndex: 5,
        genres: ['科幻惊悚', '慢热实验'],
        regionLanguage: '美国 · 英语',
        releaseYear: 2026,
        creator: 'A. Mercer',
        summary: '极简封闭空间内的心理科幻惊悚片，镜头极慢，喜欢氛围感的人奉为神作，急性子观众极易睡着。',
        externalSource: 'seed',
        externalId: 'seed_movie_2',
        createdBy: 'u_xiaolin',
        createdAt: '2026-12-22T21:15:00.000Z'
      }
    ],
    reviews: [
      {
        id: 'rev_1',
        userId: 'u_me',
        mediaId: 'm_manchang',
        watchStatus: 'done',
        attitude: 'recommend',
        rating: 5,
        content: '看到最后一集大雪落下来、王响对着过去的自己喊“往前看，别回头”的时候直接破防了，配乐和转场都是华语剧天花板级别。',
        imageUrls: [],
        isSpoiler: true,
        createdAt: '2026-12-06T23:10:00.000Z',
        updatedAt: '2026-12-06T23:10:00.000Z'
      },
      {
        id: 'rev_2',
        userId: 'u_xiaolin',
        mediaId: 'm_manchang',
        watchStatus: 'done',
        attitude: 'recommend',
        rating: 5,
        content: '前三集以为是东北家长里短下饭喜剧，结果后半程刀刀见血！范伟和彪子把人物演活了。',
        imageUrls: [],
        isSpoiler: false,
        createdAt: '2026-12-07T13:20:00.000Z',
        updatedAt: '2026-12-07T13:20:00.000Z'
      },
      {
        id: 'rev_3',
        userId: 'u_ali',
        mediaId: 'm_haodongxi',
        watchStatus: 'done',
        attitude: 'recommend',
        rating: 5,
        content: '猜声音蒙太奇那一段真的拍得太灵太浪漫了！全片没有任何说教感，走出电影院觉得晚风都是轻快的。',
        imageUrls: [],
        isSpoiler: false,
        createdAt: '2026-12-09T21:40:00.000Z',
        updatedAt: '2026-12-09T21:40:00.000Z'
      },
      {
        id: 'rev_4',
        userId: 'u_me',
        mediaId: 'm_haodongxi',
        watchStatus: 'done',
        attitude: 'recommend',
        rating: 5,
        content: '吃了阿梨的安利去看的，台词节奏绝妙，鼓手小叶和小孩姐茉莉太讨喜了！',
        imageUrls: [],
        isSpoiler: false,
        createdAt: '2026-12-11T20:05:00.000Z',
        updatedAt: '2026-12-11T20:05:00.000Z'
      },
      {
        id: 'rev_5',
        userId: 'u_ali',
        mediaId: 'm_shiri',
        watchStatus: 'doing',
        attitude: 'recommend',
        rating: 5,
        content: '熬夜一口气啃了三百章！前期副本智斗逻辑非常在线，每个配角都有高光，完全停不下来，已投喂给馆主！',
        imageUrls: [],
        isSpoiler: false,
        createdAt: '2026-12-13T01:30:00.000Z',
        updatedAt: '2026-12-13T01:30:00.000Z'
      },
      {
        id: 'rev_6',
        userId: 'u_maimai',
        mediaId: 'm_suijibodong',
        watchStatus: 'doing',
        attitude: 'recommend',
        rating: 5,
        content: '今年洗碗和地铁通勤的精神支柱，每次听完都有一种和聪明温和的朋友聊了一下午的充实感。',
        imageUrls: [],
        isSpoiler: false,
        createdAt: '2026-12-15T18:20:00.000Z',
        updatedAt: '2026-12-15T18:20:00.000Z'
      },
      {
        id: 'rev_7',
        userId: 'u_maimai',
        mediaId: 'm_xiju',
        watchStatus: 'done',
        attitude: 'recommend',
        rating: 4,
        content: '《八十一难》和几个职场本笑到捶桌子，虽然偶尔有几个节目略尬，但作为午饭电子榨菜满分合格！',
        imageUrls: [],
        isSpoiler: false,
        createdAt: '2026-12-19T12:45:00.000Z',
        updatedAt: '2026-12-19T12:45:00.000Z'
      },
      {
        id: 'rev_8',
        userId: 'u_xiaolin',
        mediaId: 'm_mouxuan',
        watchStatus: 'done',
        attitude: 'recommend',
        rating: 5,
        content: '摄影和声效氛围感拉满，深夜关灯戴耳机看简直颅内高潮！',
        imageUrls: [],
        isSpoiler: false,
        createdAt: '2026-12-22T22:00:00.000Z',
        updatedAt: '2026-12-22T22:00:00.000Z'
      },
      {
        id: 'rev_9',
        userId: 'u_maimai',
        mediaId: 'm_mouxuan',
        watchStatus: 'dropped',
        attitude: 'skip',
        rating: 1,
        content: '救命，信了小林的邪点开，主角盯着一扇门发呆了二十分钟，治疗失眠倒是一流，果断弃坑排雷！',
        imageUrls: [],
        isSpoiler: false,
        createdAt: '2026-12-24T23:10:00.000Z',
        updatedAt: '2026-12-24T23:10:00.000Z'
      }
    ],
    reactions: [
      {
        id: 'rx_1',
        reviewId: 'rev_1',
        userId: 'u_ali',
        reactionType: 'preset',
        codeOrStickerId: 'houjin',
        commentText: '',
        createdAt: '2026-12-07T09:00:00.000Z'
      },
      {
        id: 'rx_2',
        reviewId: 'rev_1',
        userId: 'u_xiaolin',
        reactionType: 'preset',
        codeOrStickerId: 'fengshen',
        commentText: '',
        createdAt: '2026-12-07T13:22:00.000Z'
      },
      {
        id: 'rx_3',
        reviewId: 'rev_3',
        userId: 'u_maimai',
        reactionType: 'preset',
        codeOrStickerId: 'chi_anli',
        commentText: '',
        createdAt: '2026-12-10T08:15:00.000Z'
      },
      {
        id: 'rx_4',
        reviewId: 'rev_7',
        userId: 'u_ali',
        reactionType: 'preset',
        codeOrStickerId: 'zhacai',
        commentText: '',
        createdAt: '2026-12-19T13:10:00.000Z'
      },
      {
        id: 'rx_5',
        reviewId: 'rev_7',
        userId: 'u_me',
        reactionType: 'preset',
        codeOrStickerId: 'ejiao',
        commentText: '',
        createdAt: '2026-12-19T18:05:00.000Z'
      },
      {
        id: 'rx_6',
        reviewId: 'rev_9',
        userId: 'u_ali',
        reactionType: 'preset',
        codeOrStickerId: 'yuanzhong',
        commentText: '',
        createdAt: '2026-12-25T09:12:00.000Z'
      },
      {
        id: 'rx_7',
        reviewId: 'rev_9',
        userId: 'u_xiaolin',
        reactionType: 'comment',
        codeOrStickerId: '',
        commentText: '哈哈哈你不懂慢节奏美学的浪漫！下次给你推爽片😂',
        createdAt: '2026-12-25T10:05:00.000Z'
      }
    ],
    recommendations: [
      {
        id: 'rec_1',
        mediaId: 'm_shiri',
        fromUserId: 'u_ali',
        toUserId: 'u_me',
        note: '馆主你不是一直在找智商在线的无限流小说吗？这本群像和伏笔绝了，快吃安利！',
        status: 'pending',
        createdAt: '2026-12-13T01:32:00.000Z'
      },
      {
        id: 'rec_2',
        mediaId: 'm_suijibodong',
        fromUserId: 'u_maimai',
        toUserId: 'u_me',
        note: '睡前散步或者做饭时听超舒服，强烈投喂给馆主～',
        status: 'pending',
        createdAt: '2026-12-16T10:00:00.000Z'
      },
      {
        id: 'rec_3',
        mediaId: 'm_haodongxi',
        fromUserId: 'u_ali',
        toUserId: 'u_me',
        note: '周末去看完心情会变超好！',
        status: 'reviewed',
        createdAt: '2026-12-09T21:42:00.000Z'
      }
    ],
    tasteProfiles: {
      u_me: {
        tasteTags: ['时代悬疑控', '细腻群像偏好', '高完成度叙事'],
        tasteSummary: '你偏爱有人物弧光与时代厚度的叙事，既能沉浸于抽丝剥茧的冷峻悬疑，也欣赏轻盈灵动的都市生活切片。',
        aiRecommendations: [
          {
            title: '尘封十三载',
            category: 'tv',
            reason: '同样是双时间线师徒追凶悬疑剧，质感扎实、生活气息浓郁，喜欢《漫长的季节》大概率会爱上。'
          },
          {
            title: '爱情神话',
            category: 'movie',
            reason: '与《好东西》同导演的沪语都市小品，饭桌群像戏妙语连珠、松弛迷人。'
          },
          {
            title: '故事FM',
            category: 'podcast',
            reason: '亲历者口述真实人生切片，极具画面感与命运纵深感。'
          }
        ],
        lastReviewCount: 2,
        source: 'preset',
        updatedAt: '2026-12-20T12:00:00.000Z'
      }
    },
    monthlyDigests: {}
  };
}
