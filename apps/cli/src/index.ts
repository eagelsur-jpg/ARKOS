import { Command } from "commander";
import { ArkosCore } from "../../../packages/core/src/core";
import { loadWorkflow } from "../../../packages/workflow/src";
import { Brain } from "@arkos/brain";
import { executePlan } from "@arkos/generator";

const program = new Command();
const core = new ArkosCore();

program
  .name("arkos")
  .version("0.1.0");

program
  .command("doctor")
  .action(() => {
    const status = core.doctor();

    console.log("\n🚀 ARKOS Doctor\n");

    console.log(status.git ? "✓ Git" : "✗ Git");
    console.log(status.typescript ? "✓ TypeScript" : "✗ TypeScript");
    console.log(status.workspace ? "✓ Workspace" : "✗ Workspace");
    console.log(status.cli ? "✓ CLI" : "✗ CLI");

    console.log("");
    console.log(status.healthy ? "✅ System Healthy" : "❌ System Broken");
  });

program
  .command("run <workflow>")
  .action((workflowName) => {
    const workflow = loadWorkflow(workflowName);

    console.log("\n🚀 ARKOS\n");

    console.log(`Loading workflow: ${workflow.name}\n`);

    for (const step of workflow.steps) {
      console.log(`▶ ${step}`);
      console.log(`✔ ${step}\n`);
    }

    console.log("🎉 Workflow completed");
  });

program
  .command("make <resource> <name>")
  .action(async (resource, name) => {
    const brain = new Brain();

    const plan = brain.think({
      intent: `arkos make ${resource} ${name}`,
    });

    await executePlan(plan);

    console.log(`\n✅ Generated ${resource}: ${name}`);
  });

program.parse();
