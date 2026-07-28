"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArkosEngine = void 0;
const brain_1 = require("@arkos/brain");
const generator_1 = require("@arkos/generator");
const task_runner_1 = require("@arkos/task-runner");
const validator_1 = require("@arkos/validator");
class ArkosEngine {
    brain = new brain_1.Brain();
    validator = new validator_1.Validator();
    runner = new task_runner_1.TaskRunner();
    async execute(request) {
        const startedAt = new Date();
        const plan = this.brain.think({
            intent: request,
        });
        const validation = this.validator.validate(plan);
        if (!validation.valid) {
            throw new Error(validation.errors.join("\n"));
        }
        await this.runner.execute({
            name: "ExecutionPlan",
            run: async () => {
                await (0, generator_1.executePlan)(plan);
            },
        });
        const finishedAt = new Date();
        return {
            success: true,
            plan,
            generatedFiles: [
                `packages/services/${plan.name}`
            ],
            executedTasks: plan.tasks.length,
            startedAt,
            finishedAt,
            durationMs: finishedAt.getTime() - startedAt.getTime(),
        };
    }
}
exports.ArkosEngine = ArkosEngine;
