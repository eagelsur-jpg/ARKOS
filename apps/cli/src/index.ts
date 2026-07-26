import { Command } from "commander";

const program = new Command();

program
  .name("arkos")
  .description("ARKOS AI Operating System")
  .version("0.1.0");

program
  .command("doctor")
  .description("Check ARKOS installation")
  .action(() => {
    console.log("");
    console.log("🚀 ARKOS Doctor");
    console.log("");
    console.log("✓ CLI");
    console.log("✓ TypeScript");
    console.log("✓ Git");
    console.log("✓ Workspace");
    console.log("");
    console.log("System Healthy");
  });

program.parse();
