"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadWorkflow = loadWorkflow;
const fs_1 = __importDefault(require("fs"));
function loadWorkflow(name) {
    const path = `workflows/${name}.json`;
    const raw = fs_1.default.readFileSync(path, "utf8");
    return JSON.parse(raw);
}
