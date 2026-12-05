import { TicksPerSecond } from "@minecraft/server";
import { getEffectDef } from "../data/effects.js";

// addEffect の duration 上限（tick）。20,000,000 tick = 約11.5日。
// 「無限」を選んだ場合はこの値を入れて実質無限にする。
export const MAX_DURATION_TICKS = 20000000;

/**
 * 秒数を tick に変換し、API の上限・下限に収める。
 * @param {number} seconds
 * @returns {number} ticks (1 .. MAX_DURATION_TICKS)
 */
export function secondsToTicks(seconds) {
  const ticks = Math.round(seconds * TicksPerSecond);
  return Math.min(Math.max(ticks, 1), MAX_DURATION_TICKS);
}

/**
 * エフェクトを付与する（コマンドではなくネイティブAPIを使う）。
 * @param {import("@minecraft/server").Player} target
 * @param {{id: string, instant?: boolean}} def
 * @param {{durationSeconds: number|null, level: number, hideParticles: boolean}} options
 *   durationSeconds が null の場合は実質無限。
 * @returns {boolean} 成功したら true
 */
export function applyEffect(target, def, options) {
  try {
    // 即時効果は持続時間の概念がないので最小値を入れる
    const durationTicks = def.instant
      ? 1
      : options.durationSeconds === null
        ? MAX_DURATION_TICKS
        : secondsToTicks(options.durationSeconds);
    target.addEffect(def.id, durationTicks, {
      amplifier: Math.min(Math.max(options.level, 1), 255) - 1,
      showParticles: !options.hideParticles,
    });
    return true;
  } catch (e) {
    console.warn(`[EasyEffects] addEffect failed (${def.id}): ${e}`);
    return false;
  }
}

/**
 * エフェクトを1つ消す。
 * @returns {boolean} 消せたら true（付いていなかった場合は false）
 */
export function removeEffect(target, id) {
  try {
    return target.removeEffect(id);
  } catch {
    return false;
  }
}

/**
 * 対象に今付いている効果の一覧を返す。
 * @returns {{def: object|undefined, typeId: string, level: number, durationSeconds: number}[]}
 */
export function getActiveEffects(target) {
  try {
    return target.getEffects().map((effect) => ({
      def: getEffectDef(effect.typeId),
      typeId: effect.typeId,
      level: (effect.amplifier ?? 0) + 1,
      durationSeconds: Math.floor((effect.duration ?? 0) / TicksPerSecond),
    }));
  } catch {
    return [];
  }
}

/** 秒数を「10分」「1時間30分」「45秒」のような表記にする */
export function formatDuration(totalSeconds) {
  if (totalSeconds >= MAX_DURATION_TICKS / TicksPerSecond - 1) return "無限";
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return m > 0 ? `${h}時間${m}分` : `${h}時間`;
  if (m > 0) return s > 0 ? `${m}分${s}秒` : `${m}分`;
  return `${s}秒`;
}
