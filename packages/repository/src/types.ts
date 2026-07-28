export interface RepositoryInfo {
  root: string;
  packageManager: string | null;
  packages: WorkspacePackage[];
}

export interface WorkspacePackage {
  name: string;
  path: string;
  dependencies: string[];
}

export interface SourceFileSymbols {
  file: string;

  imports: ImportSymbol[];
  exports: ExportSymbol[];

  classes: ClassSymbol[];
  interfaces: InterfaceSymbol[];
  enums: EnumSymbol[];

  functions: FunctionSymbol[];
  typeAliases: TypeAliasSymbol[];
  variables: VariableSymbol[];
}

export interface ImportSymbol {
  module: string;
  named: string[];
  defaultImport?: string;
}

export interface ExportSymbol {
  name: string;
  kind: string;
}

export interface ClassSymbol {
  name: string;
  extends?: string;
  implements: string[];
  methods: string[];
}

export interface InterfaceSymbol {
  name: string;
}

export interface EnumSymbol {
  name: string;
}

export interface FunctionSymbol {
  name: string;
  async: boolean;
}

export interface TypeAliasSymbol {
  name: string;
}

export interface VariableSymbol {
  name: string;
  kind: "const" | "let" | "var";
}
