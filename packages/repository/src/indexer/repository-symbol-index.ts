import { TypeScriptScanner } from "../scanner/typescript-scanner";
import { TypeScriptParser } from "../parser/typescript-parser";
import { ParsedFile } from "../parser/parsed-file";
import { RepositoryModel } from "../model/repository-model";
import { RepositoryModelBuilder } from "../builder/repository-model-builder";
import { ProjectContext } from "../semantic/project-context";

export class RepositorySymbolIndex {
  private readonly scanner = new TypeScriptScanner();
  private parser!: TypeScriptParser;
  private readonly builder = new RepositoryModelBuilder();

  build(root: string): RepositoryModel {
    const files = this.scanner.scan(root);

    const project = new ProjectContext(root);
    this.parser = new TypeScriptParser(project);

    const parsed: ParsedFile[] = [];

    for (const file of files) {
      parsed.push(this.parser.parse(file));
    }

    return this.builder.build(parsed);
  }
}
