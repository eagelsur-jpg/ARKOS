"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnginePipeline = void 0;
const engine_1 = require("./engine");
class EnginePipeline {
    engine = new engine_1.ArkosEngine();
    async run(request) {
        return this.engine.execute(request);
    }
}
exports.EnginePipeline = EnginePipeline;
