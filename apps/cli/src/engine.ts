import { EnginePipeline } from "@arkos/engine";

async function main(): Promise<void> {
  const request = process.argv.slice(2).join(" ").trim();

  if (!request) {
    console.error("Usage: arkos <request>");
    process.exit(1);
  }

  const pipeline = new EnginePipeline();

  const result = await pipeline.run(request);

  console.log("");
  console.log("Success:", result.success);
  console.log("");

  for (const file of result.generatedFiles) {
    console.log(file);
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
