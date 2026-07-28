export class FileModel {
  constructor(
    public readonly path: string,
    public readonly packageName: string,
    public readonly symbolIds: readonly string[]
  ) {}
}
