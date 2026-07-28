import { FileModel } from "./file-model";
import { MetricsModel } from "./metrics-model";
import { PackageModel } from "./package-model";
import { RelationshipModel } from "./relationship-model";
import { SymbolModel } from "./symbol-model";

export class RepositoryModel {
  constructor(
    private readonly packagesMap: ReadonlyMap<string, PackageModel>,
    private readonly filesMap: ReadonlyMap<string, FileModel>,
    private readonly symbolsMap: ReadonlyMap<string, SymbolModel>,
    private readonly relationships: readonly RelationshipModel[],
    private readonly metricsModel: MetricsModel
  ) {}

  getPackage(name: string): PackageModel | undefined {
    return this.packagesMap.get(name);
  }

  getFile(path: string): FileModel | undefined {
    return this.filesMap.get(path);
  }

  getSymbol(id: string): SymbolModel | undefined {
    return this.symbolsMap.get(id);
  }

  hasSymbol(id: string): boolean {
    return this.symbolsMap.has(id);
  }

  packages(): readonly PackageModel[] {
    return [...this.packagesMap.values()];
  }

  files(): readonly FileModel[] {
    return [...this.filesMap.values()];
  }

  symbols(): readonly SymbolModel[] {
    return [...this.symbolsMap.values()];
  }

  graph(): readonly RelationshipModel[] {
    return this.relationships;
  }

  metrics(): MetricsModel {
    return this.metricsModel;
  }

  packageCount(): number {
    return this.metricsModel.packageCount;
  }

  fileCount(): number {
    return this.metricsModel.fileCount;
  }

  symbolCount(): number {
    return this.metricsModel.symbolCount;
  }

  relationshipCount(): number {
    return this.metricsModel.relationshipCount;
  }
}
