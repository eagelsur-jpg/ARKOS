import { ParsedFile } from "../parser/parsed-file";

import { FileModel } from "../model/file-model";
import { MetricsModel } from "../model/metrics-model";
import { PackageModel } from "../model/package-model";
import { RepositoryModel } from "../model/repository-model";
import { SymbolModel } from "../model/symbol-model";
import { RelationshipModel, RelationshipKind } from "../model/relationship-model";
import { DependencyGraphModel } from "../model/dependency-graph-model";

export class RepositoryModelBuilder {
  build(files: readonly ParsedFile[]): RepositoryModel {
    const packages = new Map<string, PackageModel>();
    const fileMap = new Map<string, FileModel>();
    const symbolMap = new Map<string, SymbolModel>();
    const relationships: RelationshipModel[] = [];

    const packageFiles = new Map<string, string[]>();
    const dependencyGraph = new DependencyGraphModel();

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


    for (const rel of relationships) {
      if (rel.kind !== RelationshipKind.IMPORTS) continue;
      const m = /^@arkos\/([^\/]+)/.exec(rel.to);
      if (!m) continue;
      const target = m[1];

      const src = fileMap.get(rel.from);
      if (!src) continue;

      dependencyGraph.add(src.packageName, target);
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
      dependencyGraph,
      metrics
    );
  }
}
