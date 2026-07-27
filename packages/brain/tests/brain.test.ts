import { Brain } from "../src";

const brain = new Brain();

const plan = brain.think({
  intent: "arkos make service payment",
});

console.log("========== EXECUTION PLAN ==========");
console.log(JSON.stringify(plan, null, 2));

if (!plan.tasks || plan.tasks.length === 0) {
  throw new Error("ExecutionPlan contains no tasks.");
}

console.log("✅ Brain test passed.");
