import { world } from "@minecraft/server";
import { CONFIG } from "./config.js";
import { showMainMenu } from "./menus/menu.js";

// 醸造台（設定で変更可）を使うとメニューを開く
world.afterEvents.itemUse.subscribe((event) => {
  const player = event.source;
  if (event.itemStack?.typeId !== CONFIG.triggerItem) return;

  if (CONFIG.requiredTag && !player.hasTag(CONFIG.requiredTag)) {
    player.sendMessage("§cこのメニューを使う権限がありません");
    return;
  }

  showMainMenu(player).catch((e) =>
    console.warn(`[EasyEffects] menu error: ${e}`),
  );
});
