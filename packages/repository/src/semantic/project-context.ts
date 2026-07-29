import ts from "typescript";
import path from "node:path";
import fs from "node:fs";

export class ProjectContext {
  readonly program: ts.Program;
  readonly checker: ts.TypeChecker;
  private readonly root: string;
  private readonly nodeMap = new Map<string, ts.SourceFile>();

  constructor(root: string) {
    this.root = fs.realpathSync(root);

    const configPath = ts.findConfigFile(
      root,
      ts.sys.fileExists,
      "tsconfig.json"
    );

    if (!configPath) {
      throw new Error("tsconfig.json not found");
    }

    const config = ts.readConfigFile(
      configPath,
      ts.sys.readFile
    );

    if (config.error) {
      throw new Error(
        ts.flattenDiagnosticMessageText(
          config.error.messageText,
          "\n"
        )
      );
    }

    const parsed = ts.parseJsonConfigFileContent(
      config.config,
      ts.sys,
      path.dirname(configPath)
    );

    this.program = ts.createProgram({
      rootNames: parsed.fileNames,
      options: parsed.options,
    });

    this.checker = this.program.getTypeChecker();

    for (const sf of this.program.getSourceFiles()) {
      this.nodeMap.set(
        sf.fileName.replace(/\\/g, "/"),
        sf
      );
    }
  }

  getSourceFile(file: string): ts.SourceFile | undefined {
    return this.nodeMap.get(
      file.replace(/\\/g, "/")
    );
  }

  resolveCall(call: ts.CallExpression): string | undefined {
    try {
      const sig = this.checker.getResolvedSignature(call);
      if (!sig) return;

      const decl = sig.getDeclaration();
      if (!decl) return;

      const sf = decl.getSourceFile();

      const name =
        (decl as any).name?.getText?.() ??
        "anonymous";

      const rel = path
        .relative(this.root, sf.fileName)
        .split(path.sep)
        .join("/");

      if (
        rel.includes("node_modules") ||
        rel.endsWith(".d.ts") ||
        rel.includes("/dist/")
      ) return;

      return `${rel}:${name}`;
    } catch {
      return;
    }
  }
}
