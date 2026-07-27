export interface TemplateFile {
  path: string;
  content: string;
}

export interface TemplateDefinition {
  id: string;
  language: string;
  files: TemplateFile[];
}
