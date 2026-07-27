export interface RenderedFile {
  path: string;
  content: string;
  encoding: "utf8";
}

export interface RenderedArtifact {
  id: string;
  source: string;
  generatedAt: Date;
  files: RenderedFile[];
}
