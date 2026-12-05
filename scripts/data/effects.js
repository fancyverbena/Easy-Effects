// エフェクト定義の一元管理。
// id はバニラのエフェクトID（minecraft: 付き）、name は日本語名、
// instant: true は即時効果（持続時間の概念がないもの）。
// category: "buff" | "debuff"

export const BUFFS = [
  { id: "minecraft:speed", name: "移動速度向上" },
  { id: "minecraft:haste", name: "採掘速度向上" },
  { id: "minecraft:strength", name: "攻撃力上昇" },
  { id: "minecraft:instant_health", name: "即時回復", instant: true },
  { id: "minecraft:jump_boost", name: "跳躍力上昇" },
  { id: "minecraft:regeneration", name: "再生能力" },
  { id: "minecraft:resistance", name: "耐性" },
  { id: "minecraft:fire_resistance", name: "火炎耐性" },
  { id: "minecraft:water_breathing", name: "水中呼吸" },
  { id: "minecraft:night_vision", name: "暗視" },
  { id: "minecraft:health_boost", name: "体力増強" },
  { id: "minecraft:absorption", name: "衝撃吸収" },
  { id: "minecraft:saturation", name: "満腹度回復" },
  { id: "minecraft:conduit_power", name: "コンジットパワー" },
  { id: "minecraft:slow_falling", name: "低速落下" },
  { id: "minecraft:village_hero", name: "村の英雄" },
  { id: "minecraft:invisibility", name: "透明化" },
];

export const DEBUFFS = [
  { id: "minecraft:slowness", name: "移動速度低下" },
  { id: "minecraft:mining_fatigue", name: "採掘速度低下" },
  { id: "minecraft:instant_damage", name: "即時ダメージ", instant: true },
  { id: "minecraft:nausea", name: "吐き気" },
  { id: "minecraft:blindness", name: "盲目" },
  { id: "minecraft:hunger", name: "空腹" },
  { id: "minecraft:weakness", name: "弱体化" },
  { id: "minecraft:poison", name: "毒" },
  { id: "minecraft:wither", name: "衰弱" },
  { id: "minecraft:levitation", name: "浮遊" },
  { id: "minecraft:fatal_poison", name: "致死毒" },
  { id: "minecraft:bad_omen", name: "凶兆" },
  { id: "minecraft:raid_omen", name: "襲撃の凶兆" },
  { id: "minecraft:trial_omen", name: "試練の凶兆" },
  { id: "minecraft:darkness", name: "暗闇" },
  { id: "minecraft:wind_charged", name: "ウィンドチャージ" },
  { id: "minecraft:weaving", name: "巣張り" },
  { id: "minecraft:oozing", name: "滲出" },
  { id: "minecraft:infested", name: "寄生" },
];

for (const e of BUFFS) e.category = "buff";
for (const e of DEBUFFS) e.category = "debuff";

export const ALL_EFFECTS = [...BUFFS, ...DEBUFFS];

const byId = new Map(ALL_EFFECTS.map((e) => [e.id, e]));

/** @param {string} id minecraft:付き or なし、どちらでも引ける */
export function getEffectDef(id) {
  if (!id) return undefined;
  return byId.get(id) ?? byId.get(`minecraft:${id}`);
}

// プリセット（一括付与）。effects は id の配列。
export const PRESETS = [
  {
    name: "戦闘セット",
    description: "攻撃力上昇・耐性・再生能力・満腹度回復",
    effects: [
      "minecraft:strength",
      "minecraft:resistance",
      "minecraft:regeneration",
      "minecraft:saturation",
    ],
  },
  {
    name: "採掘セット",
    description: "採掘速度向上・暗視・火炎耐性",
    effects: [
      "minecraft:haste",
      "minecraft:night_vision",
      "minecraft:fire_resistance",
    ],
  },
  {
    name: "探索セット",
    description: "移動速度向上・跳躍力上昇・暗視・低速落下",
    effects: [
      "minecraft:speed",
      "minecraft:jump_boost",
      "minecraft:night_vision",
      "minecraft:slow_falling",
    ],
  },
  {
    name: "水中セット",
    description: "水中呼吸・コンジットパワー・暗視",
    effects: [
      "minecraft:water_breathing",
      "minecraft:conduit_power",
      "minecraft:night_vision",
    ],
  },
  {
    name: "全バフ",
    description: "即時回復を除く全てのバフ",
    effects: BUFFS.filter((e) => !e.instant).map((e) => e.id),
  },
];
