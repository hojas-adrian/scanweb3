import { Composer } from "../deps.ts";

import onStart from "../handlers/ch_start.ts";

const composer = new Composer();

composer.command("start", onStart);

export default composer;
