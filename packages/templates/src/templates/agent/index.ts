import { TemplateDefinition } from "../../types/template-definition";

export const agentTemplate: TemplateDefinition = {
  id: "agent",
  language: "typescript",
  files: [
    {
      path: "src/index.ts",
      content: `export class {{name}}Agent {

  async execute() {
    return {
      success: true
    };
  }

}
`
    },
    {
      path: "README.md",
      content: `# {{name}} Agent`
    }
  ]
};
