import { Validator } from "../src";

const validator = new Validator();

const result = validator.validate({
  id: "plan-1",
  goal: "Create service",
  metadata: {},
  tasks: [
    {
      id: "task-1",
      type: "CREATE_DIRECTORY",
      payload: {},
      dependsOn: [],
      status: "pending",
    },
  ],
  status: "ready",
});

if (!result.valid) {
  throw new Error("Validator rejected a valid plan.");
}

console.log("✅ Validator passed.");
