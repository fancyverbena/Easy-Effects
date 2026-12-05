// Easy Effects の設定。ここだけ編集すれば挙動を変えられます。
export const CONFIG = {
  // メニューを開くアイテム（独自アイテム「エフェクトメニュー」）
  triggerItem: "easy_effects:menu",

  // 初回スポーン時にメニューアイテムを持っていなければ自動で配る
  giveMenuItemOnJoin: true,

  // メニューを使える人をタグで制限したい場合はタグ名を入れる（例: "admin"）。
  // 空文字なら誰でも使えます。
  requiredTag: "",

  // 他のプレイヤーを対象に選べるようにするか
  allowTargetOthers: true,

  // クイック付与（旧バージョン互換の固定付与）の初期値
  // ※通常の付与はメニューで時間・レベルを選べます
  defaultDurationSeconds: 600,
  defaultLevel: 6,
  defaultHideParticles: true,
};
