import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { ProjectContext } from "../semantic/project-context";

import { LanguageParser } from "./language-parser";
import { ParsedFile } from "./parsed-file";

import { FileModel } from "../model/file-model";
import {
  SymbolKind,
  SymbolModel,
} from "../model/symbol-model";
import {
  RelationshipKind,
  RelationshipModel,
} from "../model/relationship-model";

export class TypeScriptParser implements LanguageParser {

  constructor(
    private readonly project?: ProjectContext
  ) {}

  parse(file: string): ParsedFile {
    const source = fs.readFileSync(file, "utf8");

    const sourceFile =
      this.project?.getSourceFile(file) ??
      ts.createSourceFile(
        file,
        source,
        ts.ScriptTarget.Latest,
        true
      );

    const normalizedFile = path
      .relative(process.cwd(), file)
      .split(path.sep)
      .join("/");

    const symbols: SymbolModel[] = [];
    const relationships: RelationshipModel[] = [];

    const packageName = path.basename(
      path.dirname(path.dirname(file))
    );

    const symbolIds: string[] = [];

    const addSymbol = (
      name: string,
      kind: SymbolKind
    ) => {
      const id = `${normalizedFile}:${name}`;

      symbolIds.push(id);

      symbols.push(
        new SymbolModel(
          id,
          name,
          kind,
          normalizedFile
        )
      );

      relationships.push(
        new RelationshipModel(
          normalizedFile,
          id,
          RelationshipKind.DECLARES
        )
      );

      return id;
    };

    const visit = (node: ts.Node): void => {
      if (ts.isImportDeclaration(node)) {
        const moduleName = (
          node.moduleSpecifier as ts.StringLiteral
        ).text;

        relationships.push(
          new RelationshipModel(
            normalizedFile,
            moduleName,
            RelationshipKind.IMPORTS
          )
        );
      }

      if (
        ts.isClassDeclaration(node) &&
        node.name
      ) {
        const id = addSymbol(
          node.name.text,
          SymbolKind.CLASS
        );

        if (node.heritageClauses) {
          for (const clause of node.heritageClauses) {
            for (const type of clause.types) {
              const target = type.expression.getText(sourceFile);

              relationships.push(
                new RelationshipModel(
                  id,
                  target,
                  clause.token === ts.SyntaxKind.ExtendsKeyword
                    ? RelationshipKind.EXTENDS
                    : RelationshipKind.IMPLEMENTS
                )
              );
            }
          }
        }
      }

      if (
        ts.isMethodDeclaration(node) &&
        node.name &&
        ts.isIdentifier(node.name)
      ) {
        const methodId = addSymbol(
          node.name.text,
          SymbolKind.METHOD
        );

        const walkCalls = (n: ts.Node): void => {
          if (ts.isCallExpression(n)) {
            const resolved =
              (this.project?.resolveCall(n)?.split(":").pop()) ??
              n.expression.getText(sourceFile).split(".").pop()!;

            relationships.push(
              new RelationshipModel(
                methodId,
                resolved,
                RelationshipKind.CALLS
              )
            );
          }
          ts.forEachChild(n, walkCalls);
        };

        if (node.body) walkCalls(node.body);
      }

      if (
        ts.isInterfaceDeclaration(node)
      ) {
        addSymbol(
          node.name.text,
          SymbolKind.INTERFACE
        );
      }

      if (
        ts.isEnumDeclaration(node)
      ) {
        addSymbol(
          node.name.text,
          SymbolKind.ENUM
        );
      }

      if (
        ts.isFunctionDeclaration(node) &&
        node.name
      ) {
        addSymbol(
          node.name.text,
          SymbolKind.FUNCTION
        );
      }

      if (
        ts.isTypeAliasDeclaration(node)
      ) {
        addSymbol(
          node.name.text,
          SymbolKind.TYPE_ALIAS
        );
      }

      if (
        ts.isVariableStatement(node)
      ) {
        for (const declaration of node.declarationList.declarations) {
          if (
            ts.isIdentifier(
              declaration.name
            )
          ) {
            addSymbol(
              declaration.name.text,
              SymbolKind.VARIABLE
            );
          }
        }
      }

      ts.forEachChild(node, visit);
    };

    visit(sourceFile);

    return {
      file: new FileModel(
        normalizedFile,
        packageName,
        symbolIds
      ),
      symbols,
      relationships,
    };
  }
}
