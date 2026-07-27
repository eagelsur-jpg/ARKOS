import { Knowledge } from "../src";

const knowledge = new Knowledge();

if (knowledge.getCapabilities().length === 0) {
  throw new Error("Capabilities registry is empty.");
}

if (knowledge.getRules().length === 0) {
  throw new Error("Rules registry is empty.");
}

if (knowledge.getTemplates().length === 0) {
  throw new Error("Templates registry is empty.");
}

console.log("✅ Knowledge registry initialized.");
