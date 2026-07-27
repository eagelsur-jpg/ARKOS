import { TemplateDefinition } from "../types";

export interface RenderContext {
  name: string;
}

export function renderTemplate(
  template: TemplateDefinition,
  context: RenderContext
): TemplateDefinition {
  return {
    ...template,
    files: template.files.map((file) => ({
      path: file.path,
      content: file.content.replaceAll(
        "{{name}}",
        capitalize(context.name)
      ),
    })),
  };
}

function capitalize(value: string): string {
  if (!value.length) return value;

  return value.charAt(0).toUpperCase() + value.slice(1);
}
