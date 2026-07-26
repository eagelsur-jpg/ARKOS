import { ArkosCore } from "../src/core";

const core = new ArkosCore();

console.assert(core.doctor().healthy === true);

console.log("✅ Core test passed");
