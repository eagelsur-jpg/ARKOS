import { ArkosEngine } from "./engine";

async function main(): Promise<void> {
  const engine = new ArkosEngine();

  const result = await engine.run("arkos make service payment");

  console.log("");
  console.log("========== ENGINE REPORT ==========");
  console.log("Confidence:", result.confidence);
  console.log("Reasoning :", result.reasoning.join(" "));
  console.log("Plan      :");
  console.dir(result.plan, { depth: null });
  console.log("==================================");
  console.log("");
  console.log("✅ Engine OK");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
