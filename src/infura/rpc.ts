import { INFURA_PROJECT_ID } from "../helpers/constants.ts";
import {
  EthGetLogsParams,
  EthGetBlockByNumberParams,
  EthLog,
  EthBlock,
} from "../helpers/types.ts";
import { applyRateLimit } from "../helpers/functions.ts";

const RPC_URL = `https://arbitrum-mainnet.infura.io/v3/${INFURA_PROJECT_ID}`;

const rpc = async <T>(
  method: string,
  params: EthGetLogsParams[] | EthGetBlockByNumberParams = [],
  signal?: AbortSignal,
): Promise<T> => {
  // Apply rate limiting
  await applyRateLimit();

  const res = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method, params, id: 1 }),
    signal,
  });

  const json = await res.json();
  if (json.error) throw new Error(json.error.message || "RPC error");
  return json.result as T;
};

export const eth_getLogs = (
  params: EthGetLogsParams[] = [],
  signal?: AbortSignal,
): Promise<EthLog[]> => rpc<EthLog[]>("eth_getLogs", params, signal);

export const eth_blockNumber = (
  params: EthGetLogsParams[] = [],
  signal?: AbortSignal,
): Promise<string> => rpc<string>("eth_blockNumber", params, signal);

export const eth_getBlockByNumber = (
  params: EthGetBlockByNumberParams = ["latest", false],
  signal?: AbortSignal,
): Promise<EthBlock> => rpc<EthBlock>("eth_getBlockByNumber", params, signal);
