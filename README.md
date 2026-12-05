# Easy Effects

独自アイテム「エフェクトメニュー」を使うだけで、バフ・デバフをかんたんに付けられる Minecraft Bedrock 向けアドオンです。
旧名「Easy-buff-debuff-add-ons」から v2.0.0 で改名し、中身も全面リニューアルしました。

## 使い方

1. **ビヘイビアパックと、フォルダ内の `resource_pack/`（リソースパック）の両方**をワールドに適用し、**「ベータ API」実験を有効化**してください（`beta` 版 API を使っているため必須です）
2. 独自アイテム**「エフェクトメニュー」**（クリスタルのアイテム）を手に持って使う（右クリック / タップ）とメニューが開きます
   - 入手方法：初回スポーン時に自動で配られます／醸造台＋ガラス瓶でクラフト／クリエイティブインベントリ／`/give @s easy_effects:menu`
3. バフ / デバフ / プリセットから付けたい効果を選び、**持続時間（10秒〜無限）とレベル（1〜10）**、パーティクルの表示を設定して付与します

## できること

- **バフ 17種 / デバフ 19種**（襲撃の凶兆・試練の凶兆・ウィンドチャージ等の新しい効果にも対応）
- **時間とレベルを毎回選べる**（旧バージョンは10分・レベル6固定でした）
- **プリセット一括付与**：戦闘 / 採掘 / 探索 / 水中 / 全バフ
- **効果の確認と消去**：今付いている効果と残り時間の一覧、全消去 / バフのみ / デバフのみ / 個別消去
- **他のプレイヤーへの付与**：メニューの「対象プレイヤーを変更」から選べます
- 付与はコマンドではなく Script API（`addEffect`）で直接行うため、正確で高速です

## 設定

`scripts/config.js` を編集すると変更できます。

| 項目 | 内容 |
|---|---|
| `triggerItem` | メニューを開くアイテム（初期値: 独自アイテム `easy_effects:menu`） |
| `giveMenuItemOnJoin` | 初回スポーン時にメニューアイテムを自動で配るか |
| `requiredTag` | 使える人をタグで制限（空文字なら全員OK、例: `"admin"`） |
| `allowTargetOthers` | 他プレイヤーへの付与を許可するか |
| `defaultHideParticles` | パーティクルを隠す設定の初期値 |

## 動作環境

- Minecraft Bedrock 1.21.80 以降（ベータ API 実験の有効化が必要）
- `@minecraft/server` / `@minecraft/server-ui` は manifest で `beta` 指定のため、ゲーム側の最新ベータ API に追従します

## 更新履歴

### v2.1.0
- メニューを開くアイテムを醸造台から独自アイテム「エフェクトメニュー」に変更（クリスタルのテクスチャ、リソースパック同梱）
- パックアイコンをクリスタルデザインに変更
- 初回スポーン時の自動配布と、醸造台＋ガラス瓶のクラフトレシピを追加

### v2.0.0
- 「Easy Effects」に改名、全面リニューアル
- 付与方式をコマンド実行から `addEffect` API に変更
- 持続時間・レベル・パーティクルを選べる設定モーダルを追加（server-ui 2.x 系の新しい記法に対応）
- プリセット、効果一覧、個別消去、対象プレイヤー変更を追加
- デバフに襲撃の凶兆・試練の凶兆など6種を追加

### v1.4.0（旧・Easy-buff-debuff-add-ons）
- Minecraft 1.21.50 対応

## 不具合・要望

https://discord.com/invite/TBUd8Jckdd

---

## English

**Easy Effects** is a Minecraft Bedrock add-on that lets you apply buffs and debuffs from a simple menu.
Use the custom item "Effect Menu" (a crystal item; apply both the behavior pack and the bundled `resource_pack/`) to open the menu, pick an effect, and choose its duration (10 seconds to infinite) and level (1-10). The item is handed out on first spawn, and can also be crafted from a brewing stand and a glass bottle.

Features: 17 buffs / 19 debuffs, one-tap presets (combat, mining, exploration, underwater, all buffs), an active-effect list with remaining time, selective removal, and applying effects to other players.
Requires the **Beta APIs** experiment to be enabled, as the pack uses the `beta` Script API modules.
