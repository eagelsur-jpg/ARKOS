import { FileModel } from "../model/file-model";
import { SymbolModel } from "../model/symbol-model";
import { RelationshipModel } from "../model/relationship-model";

export interface ParsedFile {
    file: FileModel;
    symbols: SymbolModel[];
    relationships: RelationshipModel[];
}
