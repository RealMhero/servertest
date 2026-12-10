export const MAX_PLAYER_LEVEL = 50;

export const VILLAGE_GUARD_IMAGE_URL =
  'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg5jwPqGRE_1V9Ynes82caAbRxvEW682jvZkodNyNPeIFHA9ZC3ofLe-3h8Nlx-sf1vhzlUvFSHqnk9r7aCPJFE74xA-hfrcdodCFCeucgYu-3BdmMtDRykHNhyphenhyphenJethsKcyQzTrPWSBPRhzkTXa9nENO_46XFj6_N_Ju2mRW6sJjD3OnP7eszM_VmNlwLpT/s2304/3272.png';

export type MonsterKind =
  | 'lv3_deer'
  | 'lv6_wolf'
  | 'lv11_bear'
  | 'lv18_panther_boss'
  | 'lv20_bat'
  | 'lv23_spider'
  | 'lv26_serpent'
  | 'lv31_worm_boss'
  | 'lv33_skeleton'
  | 'lv37_shaman'
  | 'lv44_spirit'
  | 'lv50_red_giant_boss';

export type MonsterArchetype =
  | 'quadruped_agile'
  | 'quadruped_prowl'
  | 'quadruped_heavy'
  | 'quadruped_boss'
  | 'flyer'
  | 'arachnid'
  | 'serpent'
  | 'worm_boss'
  | 'biped_warrior'
  | 'biped_shaman'
  | 'flyer_spirit'
  | 'biped_colossus';

export type MonsterCombatStyle = 'melee' | 'ranged';

export interface MonsterTierStats {
  kind: MonsterKind;
  archetype: MonsterArchetype;
  combatStyle: MonsterCombatStyle;
  name: string;
  level: number;
  isBoss: boolean;
  glbFile: string;
  targetHeight: number;
  hoverHeight: number;
  yawOffset: number;
  maxHp: number;
  atk: number;
  def: number;
  xpReward: number;
  scale: number;
  aggroRange: number;
  leashRange: number;
  attackRange: number;
  hitReach: number;
  moveSpeed: number;
  bodyRadius: number;
  hpBarHeight: number;
  accentHex: number;
  vfxCoreColor: [number, number, number];
  vfxEdgeColor: [number, number, number];
  attackLightHex: number;
  projectileSpeed?: number;
  portraitUrl?: string;
}

export const MONSTER_TIER_STATS: Record<MonsterKind, MonsterTierStats> = {
  lv3_deer: {
    kind: 'lv3_deer',
    archetype: 'quadruped_agile',
    combatStyle: 'melee',
    name: 'กวางป่า',
    level: 3,
    isBoss: false,
    glbFile: 'mon3.glb',
    targetHeight: 1.55,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 145,
    atk: 12,
    def: 4,
    xpReward: 55,
    scale: 1.0,
    aggroRange: 11.5,
    leashRange: 16,
    attackRange: 2.1,
    hitReach: 2.55,
    moveSpeed: 5.4,
    bodyRadius: 0.62,
    hpBarHeight: 1.95,
    accentHex: 0xf59e0b,
    vfxCoreColor: [1.45, 1.15, 0.45],
    vfxEdgeColor: [0.35, 0.85, 0.35],
    attackLightHex: 0xfbbf24,
  },
  lv6_wolf: {
    kind: 'lv6_wolf',
    archetype: 'quadruped_prowl',
    combatStyle: 'melee',
    name: 'หมาป่า',
    level: 6,
    isBoss: false,
    glbFile: 'mon6-v1.glb',
    targetHeight: 1.28,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 280,
    atk: 21,
    def: 9,
    xpReward: 105,
    scale: 1.05,
    aggroRange: 12,
    leashRange: 16.5,
    attackRange: 2.2,
    hitReach: 2.7,
    moveSpeed: 5.6,
    bodyRadius: 0.68,
    hpBarHeight: 1.72,
    accentHex: 0xf97316,
    vfxCoreColor: [1.55, 0.85, 0.35],
    vfxEdgeColor: [0.95, 0.25, 0.12],
    attackLightHex: 0xf97316,
  },
  lv11_bear: {
    kind: 'lv11_bear',
    archetype: 'quadruped_heavy',
    combatStyle: 'melee',
    name: 'หมีป่า',
    level: 11,
    isBoss: false,
    glbFile: 'mon11-v1.glb',
    targetHeight: 1.75,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 620,
    atk: 36,
    def: 16,
    xpReward: 225,
    scale: 1.2,
    aggroRange: 12.5,
    leashRange: 17.5,
    attackRange: 2.5,
    hitReach: 3.05,
    moveSpeed: 4.5,
    bodyRadius: 0.95,
    hpBarHeight: 2.25,
    accentHex: 0xd97706,
    vfxCoreColor: [1.45, 0.95, 0.32],
    vfxEdgeColor: [0.8, 0.32, 0.08],
    attackLightHex: 0xd97706,
  },
  lv18_panther_boss: {
    kind: 'lv18_panther_boss',
    archetype: 'quadruped_boss',
    combatStyle: 'melee',
    name: 'เสือดำปีศาจ',
    level: 18,
    isBoss: true,
    glbFile: 'boss15.glb',
    targetHeight: 2.45,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 2100,
    atk: 62,
    def: 28,
    xpReward: 760,
    scale: 1.9,
    aggroRange: 22,
    leashRange: 38,
    attackRange: 3.9,
    hitReach: 4.95,
    moveSpeed: 5.5,
    bodyRadius: 1.35,
    hpBarHeight: 3.1,
    accentHex: 0xc084fc,
    vfxCoreColor: [1.65, 0.45, 1.55],
    vfxEdgeColor: [0.95, 0.12, 0.45],
    attackLightHex: 0xc084fc,
  },
  lv20_bat: {
    kind: 'lv20_bat',
    archetype: 'flyer',
    combatStyle: 'melee',
    name: 'ค้างคาวถ้ำ',
    level: 20,
    isBoss: false,
    glbFile: 'mon20-v1.glb',
    targetHeight: 1.85,
    hoverHeight: 0.55,
    yawOffset: 0,
    maxHp: 1550,
    atk: 68,
    def: 31,
    xpReward: 480,
    scale: 1.15,
    aggroRange: 12.5,
    leashRange: 17.5,
    attackRange: 2.4,
    hitReach: 2.9,
    moveSpeed: 5.5,
    bodyRadius: 0.72,
    hpBarHeight: 2.8,
    accentHex: 0xf43f5e,
    vfxCoreColor: [1.55, 0.42, 0.62],
    vfxEdgeColor: [0.85, 0.08, 0.25],
    attackLightHex: 0xf43f5e,
  },
  lv23_spider: {
    kind: 'lv23_spider',
    archetype: 'arachnid',
    combatStyle: 'melee',
    name: 'แมงมุมยักษ์',
    level: 23,
    isBoss: false,
    glbFile: 'mon24-v1.glb',
    targetHeight: 1.55,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 2250,
    atk: 84,
    def: 36,
    xpReward: 680,
    scale: 1.35,
    aggroRange: 12.5,
    leashRange: 17.5,
    attackRange: 2.6,
    hitReach: 3.15,
    moveSpeed: 5.2,
    bodyRadius: 1.05,
    hpBarHeight: 2.1,
    accentHex: 0xa855f7,
    vfxCoreColor: [1.3, 0.5, 1.55],
    vfxEdgeColor: [0.55, 0.12, 0.92],
    attackLightHex: 0xa855f7,
  },
  lv26_serpent: {
    kind: 'lv26_serpent',
    archetype: 'serpent',
    combatStyle: 'melee',
    name: 'งูยักษ์',
    level: 26,
    isBoss: false,
    glbFile: 'mon27-v1.glb',
    targetHeight: 2.35,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 3150,
    atk: 100,
    def: 43,
    xpReward: 920,
    scale: 1.45,
    aggroRange: 13,
    leashRange: 18,
    attackRange: 2.85,
    hitReach: 3.45,
    moveSpeed: 4.6,
    bodyRadius: 1.0,
    hpBarHeight: 2.85,
    accentHex: 0x84cc16,
    vfxCoreColor: [1.15, 1.6, 0.4],
    vfxEdgeColor: [0.35, 0.85, 0.12],
    attackLightHex: 0x84cc16,
  },
  lv31_worm_boss: {
    kind: 'lv31_worm_boss',
    archetype: 'worm_boss',
    combatStyle: 'ranged',
    name: 'หนอนยักษ์ปีศาจ',
    level: 31,
    isBoss: true,
    glbFile: 'boss31-v1.glb',
    targetHeight: 4.2,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 6900,
    atk: 130,
    def: 56,
    xpReward: 2250,
    scale: 2.1,
    aggroRange: 25,
    leashRange: 42,
    attackRange: 11.5,
    hitReach: 13.5,
    moveSpeed: 4.0,
    bodyRadius: 1.65,
    hpBarHeight: 4.85,
    accentHex: 0xf97316,
    vfxCoreColor: [1.85, 0.72, 0.22],
    vfxEdgeColor: [0.85, 0.95, 0.15],
    attackLightHex: 0xf97316,
    projectileSpeed: 19.5,
  },
  lv33_skeleton: {
    kind: 'lv33_skeleton',
    archetype: 'biped_warrior',
    combatStyle: 'melee',
    name: 'สเกวตั้น',
    level: 33,
    isBoss: false,
    glbFile: 'mon33-v1.glb',
    targetHeight: 2.25,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 4600,
    atk: 145,
    def: 61,
    xpReward: 1420,
    scale: 1.24,
    aggroRange: 12.5,
    leashRange: 17.5,
    attackRange: 2.45,
    hitReach: 2.95,
    moveSpeed: 5.1,
    bodyRadius: 0.72,
    hpBarHeight: 2.68,
    accentHex: 0x94a3b8,
    vfxCoreColor: [0.88, 1.35, 1.65],
    vfxEdgeColor: [0.28, 0.58, 0.98],
    attackLightHex: 0x38bdf8,
  },
  lv37_shaman: {
    kind: 'lv37_shaman',
    archetype: 'biped_shaman',
    combatStyle: 'melee',
    name: 'หมอผีปีศาจ',
    level: 37,
    isBoss: false,
    glbFile: 'mon37-v1.glb',
    targetHeight: 2.4,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 6400,
    atk: 172,
    def: 71,
    xpReward: 1980,
    scale: 1.32,
    aggroRange: 13,
    leashRange: 18,
    attackRange: 2.65,
    hitReach: 3.2,
    moveSpeed: 4.8,
    bodyRadius: 0.76,
    hpBarHeight: 2.88,
    accentHex: 0xc026d3,
    vfxCoreColor: [1.5, 0.48, 1.65],
    vfxEdgeColor: [0.75, 0.12, 0.95],
    attackLightHex: 0xd946ef,
  },
  lv44_spirit: {
    kind: 'lv44_spirit',
    archetype: 'flyer_spirit',
    combatStyle: 'ranged',
    name: 'วิญญานปีศาจ',
    level: 44,
    isBoss: false,
    glbFile: 'mon44-v1.glb',
    targetHeight: 2.45,
    hoverHeight: 0.45,
    yawOffset: 0,
    maxHp: 10200,
    atk: 218,
    def: 88,
    xpReward: 3200,
    scale: 1.4,
    aggroRange: 16.5,
    leashRange: 22,
    attackRange: 9.5,
    hitReach: 11.5,
    moveSpeed: 5.3,
    bodyRadius: 0.78,
    hpBarHeight: 3.3,
    accentHex: 0x2dd4bf,
    vfxCoreColor: [0.5, 1.65, 1.55],
    vfxEdgeColor: [0.12, 0.85, 0.98],
    attackLightHex: 0x2dd4bf,
    projectileSpeed: 17.5,
  },
  lv50_red_giant_boss: {
    kind: 'lv50_red_giant_boss',
    archetype: 'biped_colossus',
    combatStyle: 'melee',
    name: 'ปีศาจยักษ์แดง',
    level: 50,
    isBoss: true,
    glbFile: 'boss50-v1.glb',
    targetHeight: 4.9,
    hoverHeight: 0,
    yawOffset: 0,
    maxHp: 22500,
    atk: 278,
    def: 108,
    xpReward: 8600,
    scale: 2.5,
    aggroRange: 26,
    leashRange: 46,
    attackRange: 4.4,
    hitReach: 5.65,
    moveSpeed: 5.0,
    bodyRadius: 1.55,
    hpBarHeight: 5.65,
    accentHex: 0xef4444,
    vfxCoreColor: [1.95, 0.48, 0.2],
    vfxEdgeColor: [1.2, 0.08, 0.1],
    attackLightHex: 0xef4444,
  },
};


export type ArmorSetTier = 'starter' | 'kings1' | 'kings2';

export interface ArmorSetDefinition {
  tier: ArmorSetTier;
  nameTh: string;
  shortName: string;
  requiredLevel: number;
  minDropMonsterLevel: number;
  dropRate: number;
  bonusHp: number;
  atkMultiplier: number;
  bonusDef: number;
  bonusCritChance: number;
  rarity: 'common' | 'epic' | 'legendary';
  accentColor: string;
  sellGold: number;
}

export const ARMOR_SET_DEFS: Record<ArmorSetTier, ArmorSetDefinition> = {
  starter: {
    tier: 'starter',
    nameTh: 'ชุดเริ่มต้น',
    shortName: 'Starter Set',
    requiredLevel: 1,
    minDropMonsterLevel: 3,
    dropRate: 0.015,
    bonusHp: 0,
    atkMultiplier: 1.0,
    bonusDef: 7,
    bonusCritChance: 0,
    rarity: 'common',
    accentColor: '#cbd5e1',
    sellGold: 120,
  },
  kings1: {
    tier: 'kings1',
    nameTh: 'ชุด Set Kings I',
    shortName: 'Kings I',
    requiredLevel: 20,
    minDropMonsterLevel: 23,
    dropRate: 0.015,
    bonusHp: 220,
    atkMultiplier: 1.24,
    bonusDef: 24,
    bonusCritChance: 0.06,
    rarity: 'epic',
    accentColor: '#fbbf24',
    sellGold: 650,
  },
  kings2: {
    tier: 'kings2',
    nameTh: 'ชุด Set Kings II',
    shortName: 'Kings II',
    requiredLevel: 35,
    minDropMonsterLevel: 33,
    dropRate: 0.015,
    bonusHp: 560,
    atkMultiplier: 1.48,
    bonusDef: 48,
    bonusCritChance: 0.12,
    rarity: 'legendary',
    accentColor: '#38bdf8',
    sellGold: 1450,
  },
};

export const ARMOR_SET_ORDER: readonly ArmorSetTier[] = ['starter', 'kings1', 'kings2'];

export type GearPieceSlot = 'helm' | 'armor' | 'arms' | 'boots' | 'ring' | 'neck' | 'sword' | 'bow';
export type GearSlotTier = 'none' | ArmorSetTier;
export type EquippedGearMap = Record<GearPieceSlot, GearSlotTier>;
export type GearPieceCounts = Record<ArmorSetTier, Record<GearPieceSlot, number>>;

export const GEAR_PIECE_ORDER: readonly GearPieceSlot[] = [
  'helm',
  'armor',
  'arms',
  'boots',
  'ring',
  'neck',
  'sword',
  'bow',
];

export const PIECE_SLOT_WEIGHTS: Record<GearPieceSlot, number> = {
  armor: 0.24,
  helm: 0.14,
  arms: 0.12,
  boots: 0.12,
  neck: 0.05,
  ring: 0.05,
  sword: 0.14,
  bow: 0.14,
};

export const DEFAULT_EQUIPPED_GEAR: EquippedGearMap = {
  helm: 'none',
  armor: 'none',
  arms: 'none',
  boots: 'none',
  ring: 'none',
  neck: 'none',
  sword: 'starter',
  bow: 'starter',
};

export function createEmptyTierCounts(): Record<GearPieceSlot, number> {
  return {
    helm: 0,
    armor: 0,
    arms: 0,
    boots: 0,
    ring: 0,
    neck: 0,
    sword: 0,
    bow: 0,
  };
}

export function createInitialPieceCounts(starterCount = 1): GearPieceCounts {
  return {
    starter: {
      helm: starterCount,
      armor: starterCount,
      arms: starterCount,
      boots: starterCount,
      ring: starterCount,
      neck: starterCount,
      sword: Math.max(1, starterCount),
      bow: Math.max(1, starterCount),
    },
    kings1: createEmptyTierCounts(),
    kings2: createEmptyTierCounts(),
  };
}

export function isValidArmorSetTier(val: unknown): val is ArmorSetTier {
  return val === 'starter' || val === 'kings1' || val === 'kings2';
}

export function isValidGearPieceSlot(val: unknown): val is GearPieceSlot {
  return (
    val === 'helm' ||
    val === 'armor' ||
    val === 'arms' ||
    val === 'boots' ||
    val === 'ring' ||
    val === 'neck' ||
    val === 'sword' ||
    val === 'bow'
  );
}

export function isValidGearSlotTier(val: unknown): val is GearSlotTier {
  return val === 'none' || isValidArmorSetTier(val);
}

export function getDominantArmorTier(gear: EquippedGearMap): ArmorSetTier {
  let k2 = 0;
  let k1 = 0;
  for (const slot of GEAR_PIECE_ORDER) {
    if (gear[slot] === 'kings2') k2++;
    else if (gear[slot] === 'kings1') k1++;
  }
  if (k2 >= 2) return 'kings2';
  if (k1 >= 2) return 'kings1';
  if (k2 > 0) return 'kings2';
  if (k1 > 0) return 'kings1';
  return 'starter';
}

export function rollArmorSetDropForMonsterLevel(monsterLevel: number): ArmorSetTier | null {
  if (monsterLevel >= ARMOR_SET_DEFS.kings2.minDropMonsterLevel && Math.random() < ARMOR_SET_DEFS.kings2.dropRate) {
    return 'kings2';
  }
  if (monsterLevel >= ARMOR_SET_DEFS.kings1.minDropMonsterLevel && Math.random() < ARMOR_SET_DEFS.kings1.dropRate) {
    return 'kings1';
  }
  if (monsterLevel >= ARMOR_SET_DEFS.starter.minDropMonsterLevel && Math.random() < ARMOR_SET_DEFS.starter.dropRate) {
    return 'starter';
  }
  return null;
}

export function rollGearPieceDropForMonsterLevel(
  monsterLevel: number,
  isBoss = false,
): { tier: ArmorSetTier; piece: GearPieceSlot } | null {
  const mult = isBoss ? 5.0 : 2.0;
  let droppedTier: ArmorSetTier | null = null;
  if (
    monsterLevel >= ARMOR_SET_DEFS.kings2.minDropMonsterLevel &&
    Math.random() < ARMOR_SET_DEFS.kings2.dropRate * mult
  ) {
    droppedTier = 'kings2';
  } else if (
    monsterLevel >= ARMOR_SET_DEFS.kings1.minDropMonsterLevel &&
    Math.random() < ARMOR_SET_DEFS.kings1.dropRate * mult
  ) {
    droppedTier = 'kings1';
  } else if (
    monsterLevel >= ARMOR_SET_DEFS.starter.minDropMonsterLevel &&
    Math.random() < ARMOR_SET_DEFS.starter.dropRate * mult
  ) {
    droppedTier = 'starter';
  }
  if (!droppedTier) return null;
  const piece = GEAR_PIECE_ORDER[Math.floor(Math.random() * GEAR_PIECE_ORDER.length)];
  return { tier: droppedTier, piece };
}

export interface PlayerCombatStats {
  level: number;
  exp: number;
  expToNext: number;
  maxHp: number;
  atk: number;
  def: number;
  critChance: number;
  critMultiplier: number;
}

export function getXpRequiredForLevel(level: number): number {
  const lv = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level)));
  return Math.round(475 * Math.pow(lv, 1.42));
}

const DEFENSE_SLOTS: readonly GearPieceSlot[] = ['helm', 'armor', 'arms', 'boots', 'ring', 'neck'];
const DEFENSE_WEIGHT_SUM = 0.72;

export function computePlayerStats(
  level: number,
  exp: number,
  armorEquipped: boolean,
  isTransformed: boolean,
  weaponMode: 'sword' | 'bow',
  equippedSet: ArmorSetTier = 'starter',
  equippedGear?: EquippedGearMap,
): PlayerCombatStats {
  const lv = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level)));

  let bonusHp = 0;
  let bonusDef = 0;
  let bonusCrit = 0;
  let atkGearMult = 1.0;
  let hasAnyArmorPiece = false;

  if (equippedGear) {
    let armorAtkBoost = 0;
    for (const slot of DEFENSE_SLOTS) {
      const slotTier = armorEquipped ? equippedGear[slot] : slot === 'ring' || slot === 'neck' ? equippedGear[slot] : 'none';
      if (slotTier === 'none') continue;
      hasAnyArmorPiece = true;
      const def = ARMOR_SET_DEFS[slotTier];
      const share = PIECE_SLOT_WEIGHTS[slot] / DEFENSE_WEIGHT_SUM;
      bonusHp += def.bonusHp * share;
      bonusDef += def.bonusDef * share;
      bonusCrit += def.bonusCritChance * share;
      armorAtkBoost += (def.atkMultiplier - 1) * share;
    }

    const activeWeaponSlot: GearPieceSlot = weaponMode === 'bow' ? 'bow' : 'sword';
    const wTier = equippedGear[activeWeaponSlot];
    const wDef = wTier === 'none' ? ARMOR_SET_DEFS.starter : ARMOR_SET_DEFS[wTier];
    const weaponAtkBoost = wDef.atkMultiplier - 1;
    atkGearMult = 1.0 + weaponAtkBoost * 0.45 + armorAtkBoost * 0.55;
  } else {
    const setBonus = armorEquipped ? ARMOR_SET_DEFS[equippedSet] : null;
    if (setBonus) {
      hasAnyArmorPiece = true;
      bonusHp = setBonus.bonusHp;
      bonusDef = setBonus.bonusDef;
      bonusCrit = setBonus.bonusCritChance;
      atkGearMult = setBonus.atkMultiplier;
    }
  }

  const maxHp = Math.round(
    120 +
      (lv - 1) * 42 +
      Math.pow(lv - 1, 1.25) * 3.5 +
      (isTransformed ? 140 : 0) +
      bonusHp,
  );

  const baseAtk = 22 + (lv - 1) * 5.9;
  const equipmentMult =
    (isTransformed ? 1.44 : hasAnyArmorPiece || armorEquipped ? 1.18 : 0.98) * atkGearMult;
  const weaponMult = weaponMode === 'bow' ? 1.05 : 1.09;
  const atk = Math.round(baseAtk * equipmentMult * weaponMult);

  const baseDef = 5 + Math.round((lv - 1) * 2.75);
  const def = Math.round(baseDef + bonusDef + (isTransformed ? 12 : 0));

  const critChance = Math.min(
    0.65,
    0.12 + (lv - 1) * 0.007 + (isTransformed ? 0.1 : 0) + bonusCrit,
  );
  const critMultiplier = isTransformed ? 1.78 : 1.56;

  return {
    level: lv,
    exp: lv >= MAX_PLAYER_LEVEL ? 0 : exp,
    expToNext: getXpRequiredForLevel(lv),
    maxHp,
    atk,
    def,
    critChance,
    critMultiplier,
  };
}

export interface DamageResult {
  damage: number;
  isCrit: boolean;
}

export function calculatePlayerDamage(
  playerStats: PlayerCombatStats,
  skillPowerRatio: number,
  targetLevel: number,
  targetDef: number,
): DamageResult {
  const levelDiff = playerStats.level - targetLevel;
  const levelFactor = Math.max(0.76, Math.min(1.48, 1 + levelDiff * 0.032));
  const defMitigation = 100 / (100 + targetDef * 1.45);
  const isCrit = Math.random() < playerStats.critChance;
  const critFactor = isCrit ? playerStats.critMultiplier : 1.0;
  const variance = 0.94 + Math.random() * 0.12;

  const raw = playerStats.atk * skillPowerRatio * levelFactor * defMitigation * critFactor * variance;
  return {
    damage: Math.max(1, Math.round(raw)),
    isCrit,
  };
}

export function calculateMonsterDamage(
  monsterAtk: number,
  monsterLevel: number,
  attackMult: number,
  playerStats: PlayerCombatStats,
): number {
  const levelDiff = monsterLevel - playerStats.level;
  const levelFactor = Math.max(0.65, Math.min(1.45, 1 + levelDiff * 0.03));
  const defMitigation = 100 / (100 + playerStats.def * 1.75);
  const variance = 0.93 + Math.random() * 0.14;
  return Math.max(2, Math.round(monsterAtk * attackMult * levelFactor * defMitigation * variance));
}
