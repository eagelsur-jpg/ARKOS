import { TypeScriptScanner } from "../scanner/typescript-scanner";
import { TypeScriptParser } from "../parser/typescript-parser";
import { ParsedFile } from "../parser/parsed-file";

import { SymbolKind } from "../model/symbol-model";

export interface RepositorySymbols {
  files: ParsedFile[];

  classes: number;
  interfaces: number;
  enums: number;
  functions: number;
  typeAliases: number;
  variables: number;
}

export class RepositorySymbolIndex {
  private readonly scanner = new TypeScriptScanner();
  private readonly parser = new TypeScriptParser();

  build(root: string): RepositorySymbols {
    const files = this.scanner.scan(root);

    const parsed: ParsedFile[] = [];

    let classes = 0;
    let interfaces = 0;
    let enums = 0;
    let functions = 0;
    let typeAliases = 0;
    let variables = 0;

    for (const file of files) {
      const result = this.parser.parse(file);

      parsed.push(result);

      for (const symbol of result.symbols) {
        switch (symbol.kind) {
          case SymbolKind.CLASS:
            classes++;
            break;

          case SymbolKind.INTERFACE:
            interfaces++;
            break;

          case SymbolKind.ENUM:
            enums++;
            break;

          case SymbolKind.FUNCTION:
            functions++;
            break;

          case SymbolKind.TYPE_ALIAS:
            typeAliases++;
            break;

          case SymbolKind.VARIABLE:
            variables++;
            break;
        }
      }
    }

    return {
      files: parsed,
      classes,
      interfaces,
      enums,
      functions,
      typeAliases,
      variables,
    };
  }
}
