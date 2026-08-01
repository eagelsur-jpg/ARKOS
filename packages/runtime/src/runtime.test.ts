import { Runtime } from "./index";

async function main(): Promise<void> {
  const runtime = new Runtime();

  const report = await runtime.execute();

  console.dir(report, { depth: null });

  process.exit(report.success ? 0 : 1);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
