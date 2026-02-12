export interface Transaction {
  hash: string;
  amount: number;
  block: number;
}

export interface EthLog {
  removed?: boolean;
  logIndex?: string;
  transactionIndex?: string;
  transactionHash?: string;
  blockHash?: string;
  blockNumber: string; // hex string (e.g. "0x199439e1")
  address: string;
  data: string;
  topics?: string[];
  [key: string]: unknown;
}

export interface EthBlock {
  baseFeePerGas?: string;
  difficulty?: string;
  extraData?: string;
  gasLimit?: string;
  gasUsed?: string;
  hash?: string;
  l1BlockNumber?: string;
  logsBloom?: string;
  miner?: string;
  mixHash?: string;
  nonce?: string;
  number: string; // hex string (e.g. "0x1994a2fa")
  parentHash?: string;
  receiptsRoot?: string;
  sendCount?: string;
  sendRoot?: string;
  sha3Uncles?: string;
  size?: string;
  stateRoot?: string;
  timestamp: string; // hex string (unix seconds, e.g. "0x6985a392")
  transactions: string[] | unknown[]; // could be array of hashes or full tx objects
  transactionsRoot?: string;
  uncles?: string[];
  [key: string]: unknown;
}

export interface EthGetLogsParams {
  address?: string | string[];
  fromBlock?: string;
  toBlock?: string;
  topics?: Array<string | null | string[]>;
  blockHash?: string;
}

export type EthGetBlockByNumberParams = [string, boolean];

export type EthBlockNumber = string; // hex string returned by eth_blockNumber

export interface Log {
  date: Date;
  amount: number;
  senderWallet: string;
  hash: string;
}

// ==== Database specific types ====

export interface LastestBlockEntry {
  id: number | string;
  created_at?: string | Date;
  lastestBlock: number;
}

export interface bookmarkedLastRecord {
  id: number;
  created_at: Date;
  block_number: number | null;
  type: "bookmarkedLastBlock" | "bookmarkedScannedBlock";
}

export interface WalletRecord {
  address: string;
  inflow: number;
  outflow: number;
  firstTrans?: string | Date | null;
  lastTrans?: string | Date | null;
}

export interface BlockRecord {
  blockNumber: number;
  hash: string;
  amount: number;
  sender: string;
  type: "inflow" | "outflow";
  created_at?: string | Date;
}

export interface TransactionLogRecord {
  id?: string;
  date: string; // ISO
  dateKey: string; // YYYY-MM-DD
  amount: number;
  senderWallet: string;
  timestamp: number; // ms
  transactionHash?: string;
  createdAt?: string | Date;
}
