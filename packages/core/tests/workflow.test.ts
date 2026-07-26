import { loadWorkflow } from "../../workflow/src";

const workflow = loadWorkflow("pinterest");

console.log(workflow.name);

console.log(workflow.steps);

console.log("✅ Workflow Loaded");
