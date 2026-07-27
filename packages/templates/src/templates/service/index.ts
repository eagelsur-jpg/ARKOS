import { TemplateDefinition } from "../../types/template-definition";

export const serviceTemplate: TemplateDefinition = {
  id: "service",
  language: "typescript",
  files: [
    {
      path: "src/index.ts",
      content: `export class {{name}}Service {

  constructor() {}

}
`
    },
    {
      path: "README.md",
      content: `# {{name}} Service`
    }
  ]
};
