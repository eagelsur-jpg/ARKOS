import { Brain, parseIntent } from "../src";

const intent = parseIntent("arkos make service payment");

if (intent.action !== "make") {
  throw new Error("Invalid action");
}

if (intent.resource !== "service") {
  throw new Error("Invalid resource");
}

if (intent.name !== "payment") {
  throw new Error("Invalid name");
}

const brain = new Brain();

const plan = brain.think({
  intent: "arkos make service payment",
});

if (plan.tasks.length !== 4) {
  throw new Error("Unexpected number of tasks");
}

const createTask = plan.tasks.find(
  (t) => t.type === "CREATE_DIRECTORY"
);

if (!createTask) {
  throw new Error("CREATE_DIRECTORY task not found");
}

if ((createTask.payload as any).path !== "packages/services/payment") {
  throw new Error("Planner generated an incorrect path");
}

console.log("✅ Intent Parser OK");
console.log("✅ Planner OK");
console.log("✅ Brain OK");
