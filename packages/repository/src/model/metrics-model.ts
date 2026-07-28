export class MetricsModel {
  constructor(
    public readonly packageCount: number,
    public readonly fileCount: number,
    public readonly symbolCount: number,
    public readonly relationshipCount: number
  ) {}
}
