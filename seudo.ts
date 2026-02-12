const savelog = (log: number) => {
  console.log(log, "saved");
};

const getlog = async (log: number): Promise<number> => {
  return 345678;
};

const savelastblock = (log: number) => {
  console.log(log, "saved");
};

const getLastestBlock = async (): Promise<number> => {
  return 5480000000;
};

const eth_getLogs = ({}: { lastblock: number; startblock: number }) => {
  return [1, 2, 3, 4];
};

const lastblock = (await getLastestBlock()) || 5480000000;
const startblock = lastblock - 1000;

const logs = eth_getLogs({ lastblock, startblock });

const tosave = (x: number[]) => {
  if (x.length <= 0) {
    savelastblock(lastblock - 1);
    return console.log("saved");
  }

  const notsaved = x
    .map((log) => {
      if (Math.random() > 0.5) {
        return log;
      }
      savelog(log);
    })
    .filter((i): i is number => !!i);

  tosave(notsaved);
};

tosave(logs);
