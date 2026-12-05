import { buildLevel } from './puzzle.js';

const chapters = [
  {
    name: '一水初开', region: '湘江 · 始渠', width: 5, height: 3, main: [1, 0, 'RRRR'],
    turns: [[1, 1], [3, 1]],
    hint: '点按石渠，顺时针转一格。试着把两条竖渠转平，让湘江水一路向东。',
    factTitle: '凿山成渠', fact: '约公元前214年，秦派史禄主持开凿灵渠，通漕运粮。今天的广西兴安，仍能看到这条两千余年前开凿的水道。',
  },
  {
    name: '绕石寻流', region: '湘江 · 曲岸', width: 6, height: 4, main: [2, 0, 'RRURRDR'],
    turns: [[1, 1], [2, 3], [3, 2], [5, 3]],
    hint: '水只走彼此相接的渠口。顺着已经亮起的水纹，找下一处断流。',
    factTitle: '山岭之间', fact: '灵渠位于越城岭与海洋山附近。两侧江水分属不同水系，古人利用相距较近的河道，在低缓的山间开渠。',
  },
  {
    name: '陡门听水', region: '南渠 · 陡门', width: 6, height: 5, main: [3, 0, 'RURRURDDR'],
    turns: [[1, 3], [2, 1], [4, 2], [7, 1], [8, 3]], gates: [3],
    hint: '红色陡门挡住水。点门一次即可打开，不会转动它的渠槽。',
    factTitle: '会升降的水阶', fact: '灵渠的传统船闸常称“陡门”。蓄水时关门，水位合适再启门，舟船便能分段跨越水位差。游戏把这一过程简化为启闭。',
  },
  {
    name: '铧嘴分江', region: '分水 · 铧嘴', width: 6, height: 5, main: [3, 0, 'RURURRDR'],
    branch: [2, 1, 'UU'], turns: [[1, 3], [2, 2], [3, 3], [5, 2]], branchTurns: [[1, 1]],
    hint: '三岔石渠就是铧嘴。先接来水，再让水同时抵达南边的漓江与上方北渠。',
    factTitle: '三七分水', fact: '铧嘴形似犁铧，配合大、小天平分配湘江来水，传统概括是“三七分水”：约三分入南渠，七分经北渠回湘江。实际水量会随来水改变。',
  },
  {
    name: '两门齐开', region: '分水 · 双闸', width: 6, height: 5, main: [3, 0, 'RRUURRDDR'],
    branch: [1, 2, 'UR'], turns: [[1, 1], [4, 3], [5, 1], [8, 2]],
    branchTurns: [[1, 2]], gates: [2, 7],
    hint: '沿着水纹找到两扇陡门，再把北渠也接通。',
    factTitle: '大小天平', fact: '大、小天平是把江水抬高的溢流坝。低水时蓄水，高水时多余的水可溢过坝顶；它们与铧嘴一道维持分水。',
  },
  {
    name: '山腹双脉', region: '南渠 · 越岭', width: 7, height: 5, main: [3, 0, 'RUURRDRDRR'],
    branch: [2, 4, 'URR'], turns: [[1, 3], [3, 2], [5, 3], [6, 1], [7, 2], [9, 1]],
    branchTurns: [[1, 3], [2, 1]], gates: [4, 8], decoys: [[3, 2, 3], [4, 4, 9]],
    hint: '多出来的旧渠不一定有用。从漓江反向找渠口，也能看清主航道。',
    factTitle: '接起两大水系', fact: '湘江汇入长江水系，漓江属于珠江水系。灵渠让南北水道相通，既是越过分水岭的一段航道，也是一条跨流域通道。',
  },
  {
    name: '惜一寸水', region: '北渠 · 计程', width: 7, height: 5, main: [4, 0, 'RURURURRDR'],
    branch: [1, 4, 'URR'], turns: [[2, 2], [4, 3], [6, 1], [7, 1], [9, 2]],
    branchTurns: [[1, 2], [2, 1]], gates: [3, 8], slack: 5, decoys: [[3, 3, 10], [2, 4, 5]],
    hint: '这次有步数上限。每次转渠或开关门都算一步，想清方向再动手。',
    factTitle: '以弯养直', fact: '灵渠因山势铺展，河道会绕开地形障碍。关卡的方格是玩法抽象，不是实地测绘；现实水工依靠长度、坡降与水位的配合。',
  },
  {
    name: '旧渠无声', region: '北渠 · 回湾', width: 7, height: 5, main: [3, 0, 'RRUULURRRDRDR'],
    branch: [1, 1, 'L'], turns: [[1, 1], [2, 1], [3, 1], [4, 3], [5, 2], [8, 1], [9, 3], [11, 2]],
    gates: [7, 10], slack: 5, decoys: [[2, 3, 10], [2, 4, 3], [3, 4, 9], [3, 5, 5]],
    hint: '石槽虽多，舟船只需一条连续的南路。北渠也要见水，但不用走船。',
    factTitle: '舟行北还', fact: '灵渠并非新挖一条笔直的河。南渠与北渠分线布置，各自接入自然河道；北渠让分得的水回归湘江。',
  },
  {
    name: '候水一刻', region: '南渠 · 水候', width: 7, height: 5, main: [4, 0, 'RURURRURDR'],
    branch: [1, 4, 'ULL'], turns: [[2, 2], [4, 3], [5, 1], [6, 3], [7, 2], [9, 1]],
    branchTurns: [[1, 1], [2, 1]], gates: [3, 8], tideGate: 1, tide: { period: 4, high: [2, 3] }, slack: 6,
    hint: '金色水候门只在高水时通行。每一步推进一刻；渠路已齐时，点「候水」推进一刻。',
    factTitle: '水涨舟起', fact: '船闸的原理利用了浮力：船随闸间水位升高或降低，不必离开水面。游戏的固定水候只是规则，不代表灵渠有规律的潮汐。',
  },
  {
    name: '三闸一程', region: '南渠 · 连门', width: 7, height: 5, main: [4, 0, 'RRUULURRRDRRD'],
    branch: [3, 2, 'RRRD'], turns: [[1, 1], [2, 2], [5, 3], [8, 1], [9, 2], [12, 3]],
    branchTurns: [[1, 1], [3, 3]], gates: [7, 11], branchGates: [2],
    tideGate: 4, tide: { period: 5, high: [3, 4] }, allocation: 3, slack: 5, decoys: [[2, 3, 9], [3, 1, 3], [4, 6, 5]],
    hint: '初试分水板：合上南三北七，再让两渠在高水时同时通流。',
    factTitle: '三十六陡门', fact: '灵渠历史上常以“三十六陡门”概括其分级通航设施。陡门经后世不断增修，不宜把这套完整数目都归到秦代初建时。',
  },
  {
    name: '重岭折流', region: '越岭 · 复道', width: 7, height: 5, main: [4, 0, 'RUURDDRRUURUR'],
    branch: [2, 2, 'URRU'], turns: [[1, 2], [3, 3], [4, 1], [6, 2], [7, 1], [9, 2], [11, 3]],
    branchTurns: [[1, 3], [2, 1]], gates: [5, 10], branchGates: [3],
    tideGate: 8, tide: { period: 5, high: [4] }, allocation: 3, slack: 4, decoys: [[3, 0, 10], [3, 3, 5], [3, 5, 9]],
    hint: '高水每五刻只有一刻。比起盲目试渠，先顺着两条出口逆推。',
    factTitle: '千载常修', fact: '运河不是一劳永逸的工程。历代对灵渠反复疏浚、修坝、整治陡门，才让地形水势各异的南北河段长期联通。',
  },
  {
    name: '江海同脉', region: '全图 · 通漕', width: 7, height: 6, main: [5, 0, 'RRULUURRDDRURUUR'],
    branch: [2, 3, 'ULURR'], turns: [[2, 2], [3, 3], [4, 2], [6, 1], [8, 3], [9, 1], [11, 2], [13, 1], [15, 3]],
    branchTurns: [[1, 3], [2, 2], [4, 1]], gates: [1, 7, 14], branchGates: [3],
    tideGate: 12, tide: { period: 6, high: [4, 5] }, allocation: 3, slack: 4, decoys: [[2, 0, 10], [3, 2, 3], [4, 5, 9], [4, 6, 5], [5, 4, 5]],
    hint: '四座陡门、一座水候门。调好南三北七，趁高水送粮舟越过最后一岭。',
    factTitle: '古渠未歇', fact: '灵渠现存于广西桂林兴安县，今天仍有灌溉等用途。它在2018年入选世界灌溉工程遗产名录，见证了水工设施的多重用途。',
  },
];

const sources = {
  history: { title: '中国社会科学网 · 千古灵渠 天下奇观', url: 'https://www.cssn.cn/ztzl/jzz/rwln/whzt/lb/202304/t20230418_5622837.shtml' },
  locks: { title: '中国国情网 · 世界最古老的船闸式运河——兴安灵渠', url: 'https://zhongguodiqing.cn/zgzz/202110/t20211011_5366297.shtml' },
  heritage: { title: '中国新闻网 · 广西千年灵渠入选世界灌溉工程遗产', url: 'https://www.chinanews.com.cn/gn/2018/08-14/8599566.shtml' },
};
const citations = ['history', 'history', 'locks', 'history', 'history', 'history', 'locks', 'locks', 'locks', 'locks', 'history', 'heritage'];

const changes = [
  '',
  '棋盘从 5×3 扩至 6×4，水路第一次拐弯。',
  '首次遇到陡门：转对石渠还不够，得点开红色闸门。',
  '首次遇到铧嘴：旋转三岔渠，让漓江和北渠同时见水。',
  '这回要打开两座陡门，还得接通北渠。',
  '棋盘扩至 7×5，沿途夹杂不必接通的旧渠。',
  '首次限步：转渠和开关陡门都耗一步。',
  '南渠更曲折，北渠则在近处回转；别被旧渠带偏。',
  '首次遇到水候门：只有高水时能通流，必要时可候水。',
  '首次调分水板：双渠须在高水时通流，而且要南三北七。',
  '每五刻仅一刻高水，接渠、分水还要算准时机。',
  '棋盘增至 7×6，再过四座陡门与一座水候门即可收卷。',
];

export const levels = chapters.map((chapter, index) =>
  buildLevel({ ...chapter, change: changes[index], citation: sources[citations[index]] }));
