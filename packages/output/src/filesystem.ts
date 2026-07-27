import { OutputWriter } from "./contracts";
import { RenderedArtifact } from "./artifacts";

export class FilesystemWriter implements OutputWriter<RenderedArtifact> {
  async write(_: RenderedArtifact): Promise<void> {
    console.log("FilesystemWriter initialized.");
  }
}
