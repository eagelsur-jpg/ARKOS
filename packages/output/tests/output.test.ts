import { FilesystemWriter } from "../src";

const writer = new FilesystemWriter();

const artifact = {
  id: "artifact-1",
  source: "generator",
  generatedAt: new Date(),
  files: [
    {
      path: "index.ts",
      content: "export {};",
      encoding: "utf8" as const,
    },
  ],
};

writer.write(artifact);

console.log("✅ Output Artifact OK");
