import { OutputWriter } from "./contracts";
import { RenderedArtifact } from "./artifacts";

export class FilesystemWriter implements OutputWriter<RenderedArtifact> {
  async write(artifact: RenderedArtifact): Promise<void> {
    console.log(
      `Writing ${artifact.files.length} file(s) from ${artifact.source}`
    );
  }
}
