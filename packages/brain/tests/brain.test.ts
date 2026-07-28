import { Brain } from "../src";

const brain = new Brain();

const plan = brain.think({
  intent: "Create payment service",
});

if (!plan.metadata.knowledgeEnabled) {
  throw new Error("Knowledge was not consulted.");
}

console.log("✅ Brain successfully consumed Knowledge.");
