export interface RenderedFile {
  path: string;
  content: string;
}

export interface RenderedArtifact {
  files: RenderedFile[];
}
