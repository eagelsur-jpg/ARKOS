export interface OutputWriter<T> {
  write(artifact: T): Promise<void>;
}
