import { Brain } from "../src";

const brain = new Brain();

const plan = brain.think({
  action: "create",
  resource: "service",
  name: "payment",
});

if (plan.metadata.templateCount <= 0) {
  throw new Error("Knowledge was not consulted.");
}

console.log("✅ Brain successfully consumed Knowledge.");
