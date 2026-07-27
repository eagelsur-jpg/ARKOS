import { TemplateRegistry } from "../src";

const template = TemplateRegistry.service();

if (template.files.length !== 2) {
  throw new Error("Unexpected template file count.");
}

console.log("✅ TemplateDefinition OK");
