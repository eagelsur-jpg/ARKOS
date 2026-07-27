import { TemplateRegistry } from "../src";

const template = TemplateRegistry.service();

if (!template.includes("{{name}}")) {
  throw new Error("Template placeholder not found.");
}

console.log("✅ Service template loaded successfully.");
