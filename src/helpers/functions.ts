import {
  eth_blockNumber,
  eth_getBlockByNumber,
  eth_getLogs,
} from "../infura/rpc.ts";
import { EthLog } from "./types.ts";
import {
  INFLOW_WALLET_ADDRESS,
  OUTFLOW_WALLET_ADDRESS,
  RATE_LIMIT_MS,
  TRANSFER_TOPIC,
  USDC_CONTRACT,
} from "./constants.ts";
import {
  bookMarkBlock,
  getBookmarkedBlock,
  saveBlock,
  saveWallet,
} from "../supabase/pooplpaydb.ts";

// Rate limiter factory with encapsulated state
const createRateLimiter = (delayMs: number, debug = false) => {
  let lastRequestTime = 0;

  return async (): Promise<void> => {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;

    if (timeSinceLastRequest < delayMs) {
      const delayNeeded = delayMs - timeSinceLastRequest;
      if (debug) {
        console.log(`[Rate Limit] Delaying ${delayNeeded.toFixed(0)}ms`);
      }
      await new Promise((resolve) => setTimeout(resolve, delayNeeded));
    }

    lastRequestTime = Date.now();
  };
};

export const applyRateLimit = createRateLimiter(RATE_LIMIT_MS);

export const padAddress = (addr: string) =>
  "0x" + "0".repeat(24) + addr.toLowerCase().replace(/^0x/, "");

export const hexToNumber = (h: string) => parseInt(h, 16);

export const toHex = (value: number | bigint | string): string => {
  if (typeof value === "string") {
    if (value.startsWith("0x")) return value;
    const asNum = parseInt(value, 10);
    return "0x" + asNum.toString(16);
  }

  if (typeof value === "bigint") {
    return "0x" + value.toString(16);
  }

  return "0x" + Math.floor(value).toString(16);
};

export const parseUSDC = (data: string) => parseInt(data, 16) / 1e6;

export const getTimestamp = async (
  blockNumber: number,
): Promise<Date | undefined> => {
  const blockNumberHex = toHex(blockNumber);

  const block = await eth_getBlockByNumber([blockNumberHex, false]);

  if (!block) {
    console.log("No se pudo obtener el bloque:", block);
    return;
  }

  const timestampHex = block.timestamp;
  const timestampDecimal = hexToNumber(timestampHex);
  return new Date(timestampDecimal * 1000);
};

/**
 * Infura functions
 */

export const getLastestBlock = async (): Promise<number> => {
  const blockHex = await eth_blockNumber();

  return hexToNumber(blockHex);
};

export const getLogs = async (): Promise<
  | {
      inflowLogs: EthLog[];
      outflowLogs: EthLog[];
      time: Date | undefined;
    }
  | undefined
> => {
  const bookMarkedBlock = await getBookmarkedBlock("bookmarkedScannedBlock");
  const lastestBlock = await getLastestBlock();

  if (!bookMarkedBlock) {
    bookMarkBlock(lastestBlock, "bookmarkedLastBlock");
  }

  const toBlock = bookMarkedBlock ? bookMarkedBlock - 1 : lastestBlock;

  const fromBlockNumber = toBlock - 50000;

  const fromBlockHex = toHex(fromBlockNumber);
  const toBlockHex = toHex(toBlock);

  const inflowLogs = await eth_getLogs([
    {
      address: USDC_CONTRACT,
      fromBlock: fromBlockHex,
      toBlock: toBlockHex || "latest",
      topics: [TRANSFER_TOPIC, null, padAddress(INFLOW_WALLET_ADDRESS)],
    },
  ]);

  const outflowLogs = await eth_getLogs([
    {
      address: USDC_CONTRACT,
      fromBlock: fromBlockHex,
      toBlock: toBlockHex || "latest",
      topics: [TRANSFER_TOPIC, padAddress(OUTFLOW_WALLET_ADDRESS), null],
    },
  ]);

  const time = await getTimestamp(fromBlockNumber);

  bookMarkBlock(fromBlockNumber, "bookmarkedScannedBlock");

  return { inflowLogs, outflowLogs, time };
};

export const parseLog = (log: EthLog) => {
  if (!log.topics || log.topics.length < 2) {
    console.warn("Invalid log topics");
    return;
  }
  if (!log.transactionHash) {
    console.warn("Missing transaction hash");
    return;
  }
  const senderWallet = "0x" + log.topics[1].slice(-40);
  const amount = parseUSDC(log.data);

  return {
    blockNumber: hexToNumber(log.blockNumber),
    amount,
    senderWallet,
    hash: log.transactionHash,
  };
};

/**
 * Procesa logs (inflow u outflow) y retorna cantidad procesada
 * Si log no es un array muestra por consola el resultado
 */
export const saveLogs = async (
  type: "inflow" | "outflow",
  logs: EthLog | EthLog[],
): Promise<number> => {
  // Si log no es un array, muestra por consola el resultado
  if (!Array.isArray(logs)) {
    console.log(logs);
    return 1;
  }

  if (!logs || logs.length === 0) {
    return 0;
  }

  try {
    await Promise.all(
      logs.map(async (log) => {
        try {
          const parsed = parseLog(log);
          if (parsed) {
            await saveWallet(parsed.senderWallet);
            await saveBlock(
              parsed.blockNumber,
              parsed.hash,
              parsed.amount,
              parsed.senderWallet,
              type,
            );
          }
        } catch (err) {
          console.error(`[saveLogs] Error processing log:`, err);
        }
      }),
    );
  } catch (err) {
    console.error(`[saveLogs] Error in Promise.all:`, err);
    throw err;
  }

  console.log(`[saveLogs] Processed ${logs.length} ${type} logs`);
  return logs.length;
};

/**
 * Loop continuo: obtiene y procesa logs mientras sean posteriores a agosto 2025
 */
export const executeLogsWhileAfterAugust2025 = async (): Promise<number> => {
  const AUGUST_2025_CUTOFF = new Date("2025-08-01T00:00:00Z").getTime();
  let processedCount = 0;
  let logsData = await getLogs();

  while (
    logsData &&
    logsData.time &&
    logsData.time.getTime() >= AUGUST_2025_CUTOFF
  ) {
    console.log(
      `[Loop] Processing batch ${processedCount + 1} from ${logsData.time.toISOString()}`,
    );

    // Procesar ambos tipos de logs
    if (logsData.inflowLogs.length > 0) {
      processedCount += await saveLogs("inflow", logsData.inflowLogs);
    }
    if (logsData.outflowLogs.length > 0) {
      processedCount += await saveLogs("outflow", logsData.outflowLogs);
    }

    logsData = await getLogs();
  }

  if (logsData?.time && logsData.time.getTime() < AUGUST_2025_CUTOFF) {
    console.log(
      `[Loop] Reached logs before August 2025 (${logsData.time.toISOString()}). Stopping...`,
    );
  } else {
    console.warn("[Loop] No logs data available. Stopping...");
  }

  console.log(`[Loop] Finished. Processed ${processedCount} total logs`);
  return processedCount;
};
