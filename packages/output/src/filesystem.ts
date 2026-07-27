import fs from "fs";
import path from "path";

import { OutputWriter } from "./contracts";
import { RenderedArtifact } from "./artifacts";

export class FilesystemWriter implements OutputWriter<RenderedArtifact> {
  async write(artifact: RenderedArtifact): Promise<void> {
    for (const file of artifact.files) {
      const target = path.resolve(process.cwd(), file.path);

      fs.mkdirSync(path.dirname(target), {
        recursive: true,
      });

      fs.writeFileSync(
        target,
        file.content,
        {
          encoding: file.encoding,
        }
      );

      console.log("✅ Wrote:", target);
    }
  }
}
