export class PackageModel {
  constructor(
    public readonly name: string,
    public readonly path: string,
    public readonly filePaths: readonly string[]
  ) {}
}
