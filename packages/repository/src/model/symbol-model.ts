export enum SymbolKind {
  CLASS = "CLASS",
  INTERFACE = "INTERFACE",
  FUNCTION = "FUNCTION",
  METHOD = "METHOD",
  ENUM = "ENUM",
  TYPE_ALIAS = "TYPE_ALIAS",
  VARIABLE = "VARIABLE",
}

export class SymbolModel {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly kind: SymbolKind,
    public readonly file: string
  ) {}
}
