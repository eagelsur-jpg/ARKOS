import ts from "typescript";

export class TypeCheckerResolver {
  static createProgram(rootFiles: string[]) {
    return ts.createProgram(rootFiles, {
      target: ts.ScriptTarget.Latest,
      module: ts.ModuleKind.CommonJS,
      allowJs: false,
      skipLibCheck: true,
      esModuleInterop: true,
    });
  }

  static checker(program: ts.Program) {
    return program.getTypeChecker();
  }

  static resolveCall(
    checker: ts.TypeChecker,
    call: ts.CallExpression
  ): string | undefined {
    const sig = checker.getResolvedSignature(call);
    if (!sig) return;

    const decl = sig.getDeclaration();
    if (!decl) return;

    const sf = decl.getSourceFile();
    const name =
      (decl as any).name?.getText?.() ??
      decl.getText().split("(")[0].trim();

    return (
      sf.fileName.replace(/\\\\/g, "/") +
      ":" +
      name
    );
  }
}
