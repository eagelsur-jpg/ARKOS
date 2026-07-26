import { Command } from "commander";
import { ArkosCore } from "../../../packages/core/src/core";

const core = new ArkosCore();
const program = new Command();

program
  .name("arkos")
  .description("ARKOS AI Operating System")
  .version("0.1.0");

program
  .command("doctor")
  .description("Check ARKOS installation")
  .action(() => {
    const status = core.doctor();

    console.log("");
    console.log("🚀 ARKOS Doctor");
    console.log("");

    console.log(status.git ? "✓ Git" : "✗ Git");
    console.log(status.typescript ? "✓ TypeScript" : "✗ TypeScript");
    console.log(status.workspace ? "✓ Workspace" : "✗ Workspace");
    console.log(status.cli ? "✓ CLI" : "✗ CLI");

    console.log("");

    console.log(status.healthy ? "✅ System Healthy" : "❌ System Broken");
  });

program.parse();
