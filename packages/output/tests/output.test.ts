import fs from "fs";
import path from "path";

import {
  FilesystemWriter,
  RenderedArtifact,
} from "../src";

async function main(): Promise<void> {
  const writer = new FilesystemWriter();

  const artifact: RenderedArtifact = {
    id: "artifact-1",
    source: "generator",
    generatedAt: new Date(),
    files: [
      {
        path: "tmp/output-demo/index.ts",
        content: "export const demo = true;\n",
        encoding: "utf8",
      },
    ],
  };

  await writer.write(artifact);

  const output = path.resolve(
    process.cwd(),
    "tmp/output-demo/index.ts"
  );

  if (!fs.existsSync(output)) {
    throw new Error("Output file was not written.");
  }

  console.log("✅ FilesystemWriter OK");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
