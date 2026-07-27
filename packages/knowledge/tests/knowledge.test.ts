import { Knowledge } from "../src";

const knowledge = new Knowledge();

console.log("Capabilities:", knowledge.getCapabilities().length);
console.log("Rules:", knowledge.getRules().length);
console.log("Templates:", knowledge.getTemplates().length);

console.log("✅ Knowledge package initialized");
