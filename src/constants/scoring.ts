export type PatternId =
  // 88-fan
  | 'bigFourWinds' | 'bigThreeDragons' | 'allGreen' | 'nineGates' | 'fourKongs'
  | 'sevenShiftedPairs' | 'thirteenOrphans'
  // 64-fan
  | 'allTerminals'
  // 48-fan
  | 'littleFourWinds' | 'littleThreeDragons' | 'allHonors' | 'fourConcealedPungs'
  | 'pureTerminalChows'
  // 32-fan
  | 'quadrupleChow' | 'fourPureShiftedPungs'
  // 24-fan
  | 'fourPureShiftedChows' | 'threeKongs' | 'allTerminalsAndHonors'
  // 16-fan
  | 'littleThreeWinds' | 'sevenPairs' | 'pureTripleChow' | 'triplePung'
  | 'mixedStraight' | 'reversibleTiles' | 'mixedTripleChow' | 'mixedShiftedPungs'
  | 'chickenHand' | 'lastTileDraw' | 'lastTileClaim' | 'outWithReplacementTile'
  | 'robbingTheKong'
  // 12-fan
  | 'lesserHonorsAndKnittedTiles' | 'knittedStraight' | 'upperFour' | 'lowerFour'
  | 'bigThreeWinds'
  // 8-fan
  | 'mixedStraight8' | 'allTypes' | 'meldedKong' | 'twoDoublePairs' | 'twoConcealedPungs'
  | 'concealedKong' | 'allSimples'
  // 6-fan
  | 'allPungs' | 'halfFlush' | 'mixedShiftedChows' | 'allTypes6'
  | 'seatWind' | 'roundWind' | 'dragonPung'
  // 4-fan
  | 'outsideHand' | 'fullyConcealed' | 'twoMeldedKongs' | 'lastTile'
  // 2-fan
  | 'dragonPair' | 'seatWindPair' | 'roundWindPair' | 'concealedHand'
  | 'allChows' | 'tileHog' | 'doubleRun' | 'mixedDoubleChow' | 'shortStraight'
  | 'twoTerminalChows' | 'pungOfTerminalsOrHonors'
  // 1-fan
  | 'pureDoubleChow' | 'selfDraw' | 'flowerTile' | 'noHonoredTiles';

export interface PatternDef {
  id: PatternId;
  name: string;
  nameZh: string;
  fan: number;
  /** Patterns that cannot coexist with this one (this pattern takes precedence) */
  excludes: PatternId[];
}

export const PATTERNS: PatternDef[] = [
  // ─── 88 fan ───────────────────────────────────────────────────
  { id: 'bigFourWinds',       name: 'Big Four Winds',        nameZh: '大四喜',   fan: 88, excludes: ['littleFourWinds', 'bigThreeWinds', 'littleThreeWinds', 'pungOfTerminalsOrHonors', 'seatWind', 'roundWind', 'allPungs'] },
  { id: 'bigThreeDragons',    name: 'Big Three Dragons',     nameZh: '大三元',   fan: 88, excludes: ['littleThreeDragons', 'dragonPung', 'allPungs'] },
  { id: 'allGreen',           name: 'All Green',             nameZh: '绿一色',   fan: 88, excludes: ['halfFlush', 'allSimples'] },
  { id: 'nineGates',          name: 'Nine Gates',            nameZh: '九莲宝灯', fan: 88, excludes: ['halfFlush', 'fullyConcealed', 'concealedHand', 'noHonoredTiles'] },
  { id: 'fourKongs',          name: 'Four Kongs',            nameZh: '四杠',     fan: 88, excludes: ['threeKongs', 'meldedKong', 'concealedKong', 'twoMeldedKongs', 'allPungs'] },
  { id: 'sevenShiftedPairs',  name: 'Seven Shifted Pairs',   nameZh: '连七对',   fan: 88, excludes: ['sevenPairs', 'halfFlush', 'fullyConcealed'] },
  { id: 'thirteenOrphans',    name: 'Thirteen Orphans',      nameZh: '十三幺',   fan: 88, excludes: ['allTerminals', 'allHonors', 'allTerminalsAndHonors'] },
  // ─── 64 fan ───────────────────────────────────────────────────
  { id: 'allTerminals',       name: 'All Terminals',         nameZh: '清幺九',   fan: 64, excludes: ['allPungs', 'outsideHand', 'allTerminalsAndHonors', 'pungOfTerminalsOrHonors', 'noHonoredTiles'] },
  // ─── 48 fan ───────────────────────────────────────────────────
  { id: 'littleFourWinds',    name: 'Little Four Winds',     nameZh: '小四喜',   fan: 48, excludes: ['bigThreeWinds', 'littleThreeWinds', 'pungOfTerminalsOrHonors', 'seatWind', 'roundWind', 'allPungs'] },
  { id: 'littleThreeDragons', name: 'Little Three Dragons',  nameZh: '小三元',   fan: 48, excludes: ['dragonPung', 'dragonPair', 'allPungs'] },
  { id: 'allHonors',          name: 'All Honors',            nameZh: '字一色',   fan: 48, excludes: ['allPungs', 'allTerminalsAndHonors', 'pungOfTerminalsOrHonors', 'noHonoredTiles'] },
  { id: 'fourConcealedPungs', name: 'Four Concealed Pungs',  nameZh: '四暗刻',   fan: 48, excludes: ['allPungs', 'threeConcealedPungs' as PatternId, 'twoConcealedPungs', 'fullyConcealed'] },
  { id: 'pureTerminalChows',  name: 'Pure Terminal Chows',   nameZh: '一色双龙会', fan: 48, excludes: ['twoTerminalChows', 'pureDoubleChow', 'shortStraight', 'allSimples', 'doubleRun'] },
  // ─── 32 fan ───────────────────────────────────────────────────
  { id: 'quadrupleChow',      name: 'Quadruple Chow',        nameZh: '一色四同顺', fan: 32, excludes: ['tripleChow' as PatternId, 'pureTripleChow', 'pureDoubleChow', 'doubleRun', 'tileHog'] },
  { id: 'fourPureShiftedPungs', name: 'Four Pure Shifted Pungs', nameZh: '一色四节高', fan: 32, excludes: ['threePureShiftedPungs' as PatternId, 'allPungs', 'pungOfTerminalsOrHonors'] },
  // ─── 24 fan ───────────────────────────────────────────────────
  { id: 'fourPureShiftedChows', name: 'Four Pure Shifted Chows', nameZh: '一色四步高', fan: 24, excludes: ['threePureShiftedChows' as PatternId, 'shortStraight', 'pureDoubleChow'] },
  { id: 'threeKongs',         name: 'Three Kongs',           nameZh: '三杠',     fan: 24, excludes: ['twoMeldedKongs', 'meldedKong', 'concealedKong'] },
  { id: 'allTerminalsAndHonors', name: 'All Terminals and Honors', nameZh: '混幺九', fan: 24, excludes: ['outsideHand', 'allPungs', 'pungOfTerminalsOrHonors', 'noHonoredTiles'] },
  // ─── 16 fan ───────────────────────────────────────────────────
  { id: 'littleThreeWinds',   name: 'Little Three Winds',    nameZh: '小三风',   fan: 16, excludes: ['pungOfTerminalsOrHonors', 'seatWind', 'roundWind'] },
  { id: 'sevenPairs',         name: 'Seven Pairs',           nameZh: '七对',     fan: 16, excludes: ['concealedHand', 'tileHog'] },
  { id: 'pureTripleChow',     name: 'Pure Triple Chow',      nameZh: '一色三同顺', fan: 16, excludes: ['pureDoubleChow', 'mixedTripleChow', 'tileHog'] },
  { id: 'triplePung',         name: 'Triple Pung',           nameZh: '三色三同刻', fan: 16, excludes: ['mixedShiftedPungs', 'pungOfTerminalsOrHonors'] },
  { id: 'mixedStraight',      name: 'Mixed Straight',        nameZh: '花龙',     fan: 16, excludes: [] },
  { id: 'reversibleTiles',    name: 'Reversible Tiles',      nameZh: '推不倒',   fan: 16, excludes: ['noHonoredTiles'] },
  { id: 'mixedTripleChow',    name: 'Mixed Triple Chow',     nameZh: '三色三步高', fan: 16, excludes: ['mixedDoubleChow', 'shortStraight'] },
  { id: 'mixedShiftedPungs',  name: 'Mixed Shifted Pungs',   nameZh: '三色三节高', fan: 16, excludes: ['pungOfTerminalsOrHonors'] },
  { id: 'chickenHand',        name: 'Chicken Hand',          nameZh: '无番和',   fan: 8, excludes: [] },
  { id: 'lastTileDraw',       name: 'Last Tile Draw',        nameZh: '海底捞月', fan: 8, excludes: ['selfDraw'] },
  { id: 'lastTileClaim',      name: 'Last Tile Claim',       nameZh: '河底捞鱼', fan: 8, excludes: [] },
  { id: 'outWithReplacementTile', name: 'Out with Replacement Tile', nameZh: '杠上开花', fan: 8, excludes: ['selfDraw'] },
  { id: 'robbingTheKong',     name: 'Robbing the Kong',      nameZh: '抢杠和',   fan: 8, excludes: [] },
  // ─── 12 fan ───────────────────────────────────────────────────
  { id: 'lesserHonorsAndKnittedTiles', name: 'Lesser Honors and Knitted Tiles', nameZh: '全不靠', fan: 12, excludes: [] },
  { id: 'knittedStraight',    name: 'Knitted Straight',      nameZh: '组合龙',   fan: 12, excludes: ['noHonoredTiles'] },
  { id: 'upperFour',          name: 'Upper Four',            nameZh: '全大',     fan: 12, excludes: ['noHonoredTiles', 'allSimples'] },
  { id: 'lowerFour',          name: 'Lower Four',            nameZh: '全小',     fan: 12, excludes: ['noHonoredTiles', 'allSimples'] },
  { id: 'bigThreeWinds',      name: 'Big Three Winds',       nameZh: '大三风',   fan: 12, excludes: ['pungOfTerminalsOrHonors', 'seatWind', 'roundWind'] },
  // ─── 8 fan ────────────────────────────────────────────────────
  { id: 'mixedStraight8',     name: 'Mixed Straight (8)',    nameZh: '混一色龙', fan: 8, excludes: [] },
  { id: 'allTypes',           name: 'All Types',             nameZh: '五门齐',   fan: 6, excludes: [] },
  { id: 'meldedKong',         name: 'Melded Kong',           nameZh: '明杠',     fan: 8, excludes: [] },
  { id: 'twoDoublePairs',     name: 'Two Double Pairs',      nameZh: '双同刻',   fan: 8, excludes: ['pungOfTerminalsOrHonors'] },
  { id: 'twoConcealedPungs',  name: 'Two Concealed Pungs',   nameZh: '双暗刻',   fan: 2, excludes: [] },
  { id: 'concealedKong',      name: 'Concealed Kong',        nameZh: '暗杠',     fan: 8, excludes: [] },
  { id: 'allSimples',         name: 'All Simples',           nameZh: '断幺',     fan: 2, excludes: ['noHonoredTiles'] },
  // ─── 6 fan ────────────────────────────────────────────────────
  { id: 'allPungs',           name: 'All Pungs',             nameZh: '碰碰胡',   fan: 6, excludes: ['allChows'] },
  { id: 'halfFlush',          name: 'Half Flush',            nameZh: '混一色',   fan: 6, excludes: ['noHonoredTiles'] },
  { id: 'mixedShiftedChows',  name: 'Mixed Shifted Chows',   nameZh: '三色三步高', fan: 6, excludes: ['mixedDoubleChow', 'shortStraight'] },
  { id: 'allTypes6',          name: 'All Types (6)',         nameZh: '五门齐',   fan: 6, excludes: [] },
  { id: 'seatWind',           name: 'Seat Wind',             nameZh: '自风刻',   fan: 4, excludes: ['pungOfTerminalsOrHonors'] },
  { id: 'roundWind',          name: 'Round Wind',            nameZh: '场风刻',   fan: 4, excludes: ['pungOfTerminalsOrHonors'] },
  { id: 'dragonPung',         name: 'Dragon Pung',           nameZh: '箭刻',     fan: 6, excludes: ['pungOfTerminalsOrHonors'] },
  // ─── 4 fan ────────────────────────────────────────────────────
  { id: 'outsideHand',        name: 'Outside Hand',          nameZh: '全带幺',   fan: 4, excludes: ['noHonoredTiles'] },
  { id: 'fullyConcealed',     name: 'Fully Concealed',       nameZh: '门前清',   fan: 4, excludes: ['concealedHand'] },
  { id: 'twoMeldedKongs',     name: 'Two Melded Kongs',      nameZh: '双明杠',   fan: 4, excludes: ['meldedKong'] },
  { id: 'lastTile',           name: 'Last Tile',             nameZh: '和绝张',   fan: 4, excludes: [] },
  // ─── 2 fan ────────────────────────────────────────────────────
  { id: 'dragonPair',         name: 'Dragon Pair',           nameZh: '箭对',     fan: 2, excludes: [] },
  { id: 'seatWindPair',       name: 'Seat Wind Pair',        nameZh: '自风对',   fan: 2, excludes: [] },
  { id: 'roundWindPair',      name: 'Round Wind Pair',       nameZh: '场风对',   fan: 2, excludes: [] },
  { id: 'concealedHand',      name: 'Concealed Hand',        nameZh: '不求人',   fan: 2, excludes: [] },
  { id: 'allChows',           name: 'All Chows',             nameZh: '平胡',     fan: 2, excludes: ['allPungs'] },
  { id: 'tileHog',            name: 'Tile Hog',              nameZh: '四归一',   fan: 2, excludes: [] },
  { id: 'doubleRun',          name: 'Double Run',            nameZh: '双龙',     fan: 2, excludes: ['mixedDoubleChow', 'pureDoubleChow'] },
  { id: 'mixedDoubleChow',    name: 'Mixed Double Chow',     nameZh: '老少副',   fan: 1, excludes: [] },
  { id: 'shortStraight',      name: 'Short Straight',        nameZh: '连六',     fan: 1, excludes: [] },
  { id: 'twoTerminalChows',   name: 'Two Terminal Chows',    nameZh: '老少副',   fan: 1, excludes: ['mixedDoubleChow', 'shortStraight'] },
  { id: 'pungOfTerminalsOrHonors', name: 'Pung of Terminals or Honors', nameZh: '幺九刻', fan: 1, excludes: [] },
  // ─── 1 fan ────────────────────────────────────────────────────
  { id: 'pureDoubleChow',     name: 'Pure Double Chow',      nameZh: '一般高',   fan: 1, excludes: ['mixedDoubleChow', 'shortStraight'] },
  { id: 'selfDraw',           name: 'Self Draw',             nameZh: '自摸',     fan: 1, excludes: [] },
  { id: 'flowerTile',         name: 'Flower Tile',           nameZh: '花牌',     fan: 1, excludes: [] },
  { id: 'noHonoredTiles',     name: 'No Honored Tiles',      nameZh: '无字',     fan: 1, excludes: [] },
];

export const PATTERN_MAP: Record<PatternId, PatternDef> = Object.fromEntries(
  PATTERNS.map(p => [p.id, p])
) as Record<PatternId, PatternDef>;
