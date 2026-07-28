export enum RelationshipKind {
  IMPORTS = "IMPORTS",
  EXPORTS = "EXPORTS",
  DECLARES = "DECLARES",
  EXTENDS = "EXTENDS",
  IMPLEMENTS = "IMPLEMENTS",
  CALLS = "CALLS",
  USES = "USES",
  BELONGS_TO = "BELONGS_TO",
}

export class RelationshipModel {
  constructor(
    public readonly from: string,
    public readonly to: string,
    public readonly kind: RelationshipKind
  ) {}
}
