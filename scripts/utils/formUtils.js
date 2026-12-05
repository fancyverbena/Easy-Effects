import { system } from "@minecraft/server";
import { FormCancelationReason } from "@minecraft/server-ui";

const MAX_BUSY_RETRIES = 20;

/**
 * フォームを表示する。プレイヤーが他のUIを開いている等で
 * UserBusy になった場合は少し待って再試行する。
 * キャンセルされた場合はそのレスポンスをそのまま返す。
 * 表示できなかった場合は undefined を返す。
 */
export async function showForm(form, player) {
  for (let attempt = 0; attempt <= MAX_BUSY_RETRIES; attempt++) {
    try {
      const response = await form.show(player);
      if (
        response.canceled &&
        response.cancelationReason === FormCancelationReason.UserBusy &&
        attempt < MAX_BUSY_RETRIES
      ) {
        await system.waitTicks(5);
        continue;
      }
      return response;
    } catch (e) {
      // FormRejectError（UserBusy 等）もリトライ対象にする
      const reason = e?.reason ?? e?.cancelationReason;
      if (reason === FormCancelationReason.UserBusy && attempt < MAX_BUSY_RETRIES) {
        await system.waitTicks(5);
        continue;
      }
      console.warn(`[EasyEffects] form show failed: ${e}`);
      return undefined;
    }
  }
  return undefined;
}
