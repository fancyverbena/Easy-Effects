import { world } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { CONFIG } from "../config.js";
import { BUFFS, DEBUFFS, PRESETS, getEffectDef } from "../data/effects.js";
import {
  applyEffect,
  removeEffect,
  getActiveEffects,
  formatDuration,
} from "../utils/effectUtils.js";
import { showForm } from "../utils/formUtils.js";

// メニューを開いた人ごとの「対象プレイヤー」の選択状態（playerId -> targetId）
const targetByPlayer = new Map();

function resolveTarget(player) {
  if (!CONFIG.allowTargetOthers) return player;
  const targetId = targetByPlayer.get(player.id);
  if (!targetId || targetId === player.id) return player;
  return world.getAllPlayers().find((p) => p.id === targetId) ?? player;
}

const DURATION_OPTIONS = [
  { label: "10秒", seconds: 10 },
  { label: "30秒", seconds: 30 },
  { label: "1分", seconds: 60 },
  { label: "5分", seconds: 300 },
  { label: "10分", seconds: 600 },
  { label: "30分", seconds: 1800 },
  { label: "1時間", seconds: 3600 },
  { label: "無限", seconds: null },
];

/**
 * 付与設定のモーダル（時間・レベル・パーティクル）。
 * server-ui 2.x 系の新しい引数形式（optionsオブジェクト）で書いている。
 * @returns {{durationSeconds: number|null, level: number, hideParticles: boolean}|undefined}
 */
async function showSettingsModal(player, title) {
  const form = new ModalFormData()
    .title(title)
    .dropdown(
      "持続時間",
      DURATION_OPTIONS.map((o) => o.label),
      { defaultValueIndex: 4 },
    )
    .slider("レベル", 1, 10, { valueStep: 1, defaultValue: 1 })
    .toggle("パーティクルを隠す", { defaultValue: CONFIG.defaultHideParticles });

  const response = await showForm(form, player);
  if (!response || response.canceled) return undefined;

  const [durationIndex, level, hideParticles] = response.formValues;
  return {
    durationSeconds: DURATION_OPTIONS[durationIndex]?.seconds ?? 600,
    level,
    hideParticles,
  };
}

function notifyApplied(player, target, def, settings) {
  const durationText = def.instant
    ? ""
    : `（${settings.durationSeconds === null ? "無限" : formatDuration(settings.durationSeconds)}・レベル${settings.level}）`;
  if (target.id === player.id) {
    player.sendMessage(`§a${def.name}を付与しました${durationText}`);
  } else {
    player.sendMessage(`§a${target.name}に${def.name}を付与しました${durationText}`);
    target.sendMessage(`§a${player.name}から${def.name}が付与されました${durationText}`);
  }
}

// ---------------------------------------------------------------- メインメニュー

export async function showMainMenu(player) {
  for (;;) {
    const target = resolveTarget(player);
    const form = new ActionFormData()
      .title("Easy Effects")
      .body(`対象: ${target.id === player.id ? "自分" : target.name}\n付けたい効果の種類を選んでください。`)
      .button("バフを付ける")
      .button("デバフを付ける")
      .button("プリセット（一括付与）")
      .button("現在の効果を見る")
      .button("効果を消す")
      .button("対象プレイヤーを変更")
      .button("閉じる");

    const response = await showForm(form, player);
    if (!response || response.canceled) return;

    switch (response.selection) {
      case 0:
        await showEffectListMenu(player, target, BUFFS, "バフ");
        break;
      case 1:
        await showEffectListMenu(player, target, DEBUFFS, "デバフ");
        break;
      case 2:
        await showPresetMenu(player, target);
        break;
      case 3:
        await showStatusMenu(player, target);
        break;
      case 4:
        await showClearMenu(player, target);
        break;
      case 5:
        await showTargetMenu(player);
        break;
      default:
        return;
    }
  }
}

// ---------------------------------------------------------------- 効果リスト

async function showEffectListMenu(player, target, defs, categoryName) {
  for (;;) {
    const form = new ActionFormData()
      .title(`Easy Effects - ${categoryName}`)
      .body("付与する効果を選んでください。次に時間とレベルを設定します。");
    for (const def of defs) form.button(def.name);
    form.button("戻る");

    const response = await showForm(form, player);
    if (!response || response.canceled) return;
    if (response.selection === defs.length) return;

    const def = defs[response.selection];
    if (!def) return;

    const settings = await showSettingsModal(player, def.name);
    if (!settings) continue;

    if (applyEffect(target, def, settings)) {
      notifyApplied(player, target, def, settings);
    } else {
      player.sendMessage(`§c${def.name}の付与に失敗しました`);
    }
  }
}

// ---------------------------------------------------------------- プリセット

async function showPresetMenu(player, target) {
  for (;;) {
    const form = new ActionFormData()
      .title("Easy Effects - プリセット")
      .body("複数の効果をまとめて付与します。");
    for (const preset of PRESETS) form.button(`${preset.name}\n${preset.description}`);
    form.button("戻る");

    const response = await showForm(form, player);
    if (!response || response.canceled) return;
    if (response.selection === PRESETS.length) return;

    const preset = PRESETS[response.selection];
    if (!preset) return;

    const settings = await showSettingsModal(player, preset.name);
    if (!settings) continue;

    let applied = 0;
    for (const id of preset.effects) {
      const def = getEffectDef(id);
      if (def && applyEffect(target, def, settings)) applied++;
    }
    const durationText =
      settings.durationSeconds === null
        ? "無限"
        : formatDuration(settings.durationSeconds);
    player.sendMessage(
      `§aプリセット「${preset.name}」を${target.id === player.id ? "自分" : target.name}に付与しました（${applied}件・${durationText}・レベル${settings.level}）`,
    );
    if (target.id !== player.id) {
      target.sendMessage(`§a${player.name}からプリセット「${preset.name}」が付与されました`);
    }
  }
}

// ---------------------------------------------------------------- 現在の効果

async function showStatusMenu(player, target) {
  const active = getActiveEffects(target);
  const lines =
    active.length === 0
      ? "付いている効果はありません。"
      : active
          .map((e) => {
            const name = e.def?.name ?? e.typeId;
            return `・${name} レベル${e.level}（残り ${formatDuration(e.durationSeconds)}）`;
          })
          .join("\n");

  const form = new ActionFormData()
    .title("Easy Effects - 現在の効果")
    .body(`対象: ${target.name}\n${lines}`)
    .button("戻る");

  await showForm(form, player);
}

// ---------------------------------------------------------------- 消去

async function showClearMenu(player, target) {
  for (;;) {
    const form = new ActionFormData()
      .title("Easy Effects - 効果を消す")
      .body(`対象: ${target.name}`)
      .button("全て消す")
      .button("バフのみ消す")
      .button("デバフのみ消す")
      .button("個別に消す")
      .button("戻る");

    const response = await showForm(form, player);
    if (!response || response.canceled) return;

    if (response.selection === 4) return;

    if (response.selection === 3) {
      await showRemoveOneMenu(player, target);
      continue;
    }

    const active = getActiveEffects(target);
    let removed = 0;
    for (const e of active) {
      const category = e.def?.category;
      const shouldRemove =
        response.selection === 0 ||
        (response.selection === 1 && category === "buff") ||
        (response.selection === 2 && category === "debuff");
      // 定義に無い効果は「全て消す」のときだけ対象にする
      if (shouldRemove && removeEffect(target, e.typeId)) removed++;
    }
    player.sendMessage(
      removed > 0
        ? `§a${target.name}の効果を${removed}件消しました`
        : "消せる効果がありませんでした",
    );
  }
}

async function showRemoveOneMenu(player, target) {
  for (;;) {
    const active = getActiveEffects(target);
    if (active.length === 0) {
      player.sendMessage("付いている効果はありません");
      return;
    }
    const form = new ActionFormData()
      .title("Easy Effects - 個別に消す")
      .body("消す効果を選んでください。");
    for (const e of active) {
      form.button(`${e.def?.name ?? e.typeId} レベル${e.level}`);
    }
    form.button("戻る");

    const response = await showForm(form, player);
    if (!response || response.canceled) return;
    if (response.selection === active.length) return;

    const chosen = active[response.selection];
    if (chosen && removeEffect(target, chosen.typeId)) {
      player.sendMessage(`§a${chosen.def?.name ?? chosen.typeId}を消しました`);
    }
  }
}

// ---------------------------------------------------------------- 対象変更

async function showTargetMenu(player) {
  const players = world.getAllPlayers();
  const form = new ActionFormData()
    .title("Easy Effects - 対象プレイヤー")
    .body("効果を付ける相手を選んでください。");
  for (const p of players) form.button(p.id === player.id ? `${p.name}（自分）` : p.name);

  const response = await showForm(form, player);
  if (!response || response.canceled) return;

  const chosen = players[response.selection];
  if (!chosen) return;
  targetByPlayer.set(player.id, chosen.id);
  player.sendMessage(`§a対象を${chosen.name}に変更しました`);
}
