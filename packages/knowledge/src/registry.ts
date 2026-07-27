import { Capability } from "./models/capability";
import { Rule } from "./models/rule";
import { TemplateMetadata } from "./models/template";

export const capabilities: Capability[] = [
  {
    id: "cap-generator",
    name: "Code Generation",
    description: "Generate project artifacts from execution plans.",
  },
  {
    id: "cap-templates",
    name: "Template Rendering",
    description: "Render project templates into files.",
  },
];

export const rules: Rule[] = [
  {
    id: "rule-readme",
    description: "Every package must contain a README.md file.",
  },
  {
    id: "rule-index",
    description: "Every package must export an index.ts entry point.",
  },
  {
    id: "rule-tests",
    description: "Every package should include tests.",
  },
];

export const templates: TemplateMetadata[] = [
  {
    id: "service",
    name: "Service",
    language: "TypeScript",
  },
];
