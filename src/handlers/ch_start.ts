import { Context } from "../deps.ts";
import { executeLogsWhileAfterAugust2025 } from "../helpers/functions.ts";

export default async (ctx: Context) => {
  try {
    const processed = await executeLogsWhileAfterAugust2025();
    return await ctx.reply(
      `✅ Loop completado. Total: ${processed} logs procesados`,
    );
  } catch (error) {
    console.error("[Handler] Error:", error);
    return await ctx.reply(
      `❌ Error: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};
