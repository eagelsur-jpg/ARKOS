import { Brain } from "@arkos/brain";
import { Generator } from "../src";

const brain = new Brain();
const generator = new Generator();

const plan = brain.think({
  intent: "arkos make service payment",
});

const artifact = generator.generate(plan);

if (artifact.id !== plan.id) {
  throw new Error("Artifact ID mismatch.");
}

console.log("✅ Generator pipeline validated.");
