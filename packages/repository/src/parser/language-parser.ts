import { ParsedFile } from "./parsed-file";

export interface LanguageParser {
    parse(file: string): ParsedFile;
}
