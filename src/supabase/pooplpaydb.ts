import { bookmarkedLastRecord, WalletRecord } from "../helpers/types.ts";
import { readOne, upsert } from "./supabase.ts";

export const getBookmarkedBlock = async (
  type: "bookmarkedLastBlock" | "bookmarkedScannedBlock",
): Promise<number | null> => {
  const response: bookmarkedLastRecord = await readOne(
    "bookmarks",
    type,
    "type",
  );

  if (!response) {
    console.warn("No se encontraron bloques en la base de datos.");
    return null;
  }

  console.log(response);

  return response.block_number;
};

export const bookMarkBlock = async (
  blockNumber: number,
  type: "bookmarkedLastBlock" | "bookmarkedScannedBlock",
) => {
  return await upsert(
    "bookmarks",
    {
      block_number: blockNumber,
      type,
    },
    "type",
  );
};

export const getWallet = async (wallet: string): Promise<WalletRecord | null> =>
  await readOne("wallets", wallet, "address");

export const saveWallet = async (wallet: string) => {
  await upsert(
    "wallets",
    {
      address: wallet,
      inflow: 0,
      outflow: 0,
    },
    "address",
  );
};

export const saveBlock = async (
  blockNumber: number,
  hash: string,
  amount: number,
  sender: string,
  type: "inflow" | "outflow",
) => {
  await upsert(
    "blocks",
    {
      block_number: blockNumber,
      hash,
      amount,
      sender,
      type,
    },
    "block_number",
  );
};
