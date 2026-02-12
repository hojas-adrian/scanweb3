import { Context } from "../deps.ts";

export default async (ctx: Context, msg: string) => {
  return await ctx.reply(`response: ${msg}`);
};
