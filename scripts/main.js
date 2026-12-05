import { world, ItemStack } from "@minecraft/server";
import { CONFIG } from "./config.js";
import { showMainMenu } from "./menus/menu.js";

// 独自アイテム「エフェクトメニュー」を使うとメニューを開く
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

// 初回スポーン時、メニューアイテムを持っていなければ配る
world.afterEvents.playerSpawn.subscribe((event) => {
  if (!CONFIG.giveMenuItemOnJoin || !event.initialSpawn) return;
  const player = event.player;
  try {
    const container = player.getComponent("inventory")?.container;
    if (!container) return;
    for (let i = 0; i < container.size; i++) {
      if (container.getItem(i)?.typeId === CONFIG.triggerItem) return;
    }
    container.addItem(new ItemStack(CONFIG.triggerItem, 1));
    player.sendMessage("§a「エフェクトメニュー」を配りました。手に持って使うとメニューが開きます");
  } catch (e) {
    console.warn(`[EasyEffects] give menu item failed: ${e}`);
  }
});
