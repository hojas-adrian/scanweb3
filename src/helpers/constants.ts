export const VERSION = [0, 0, 0];

export const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN")!;
export const USER_ID = Deno.env.get("USER_ID")!;

export const INFURA_PROJECT_ID = Deno.env.get("VITE_INFURA_PROJECT_ID");

export const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
export const SUPABASE_KEY = Deno.env.get("SUPABASE_KEY")!;

export const TRANSFER_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
export const USDC_CONTRACT = "0xaf88d065e77c8cC2239327C5EDb3A432268e5831";
export const INFLOW_WALLET_ADDRESS =
  "0x1D262425dc046b8bb26B4DB4f4Cd754804208049";
export const OUTFLOW_WALLET_ADDRESS =
  "0x6300D4019E54310f44fEbcD12aCd7B7C7c5B646C";

export const RATE_LIMIT_MS = 1000;
