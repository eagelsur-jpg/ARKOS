import { ParsedFile } from "../parser/parsed-file";

import { FileModel } from "../model/file-model";
import { MetricsModel } from "../model/metrics-model";
import { PackageModel } from "../model/package-model";
import { RepositoryModel } from "../model/repository-model";
import { SymbolModel } from "../model/symbol-model";
import { RelationshipModel } from "../model/relationship-model";

export class RepositoryModelBuilder {
  build(files: readonly ParsedFile[]): RepositoryModel {
    const packages = new Map<string, PackageModel>();
    const fileMap = new Map<string, FileModel>();
    const symbolMap = new Map<string, SymbolModel>();
    const relationships: RelationshipModel[] = [];

    const packageFiles = new Map<string, string[]>();

    for (const parsed of files) {
      fileMap.set(parsed.file.path, parsed.file);

      for (const symbol of parsed.symbols) {
        symbolMap.set(symbol.id, symbol);
      }

      relationships.push(...parsed.relationships);

      const list =
        packageFiles.get(parsed.file.packageName) ?? [];

      list.push(parsed.file.path);

      packageFiles.set(parsed.file.packageName, list);
    }

    for (const [packageName, filePaths] of packageFiles) {
      packages.set(
        packageName,
        new PackageModel(
          packageName,
          packageName,
          filePaths
        )
      );
    }

    const metrics = new MetricsModel(
      packages.size,
      fileMap.size,
      symbolMap.size,
      relationships.length
    );

    return new RepositoryModel(
      packages,
      fileMap,
      symbolMap,
      relationships,
      metrics
    );
  }
}
