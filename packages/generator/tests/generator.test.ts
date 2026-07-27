import { Brain } from "@arkos/brain";
import { Generator } from "../src";

const brain = new Brain();
const generator = new Generator();

const plan = brain.think({
  intent: "arkos make service payment",
});

generator.execute(plan);

console.log("✅ Generator executed ExecutionPlan.");
