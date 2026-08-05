import fs from "node:fs";
import path from "node:path";

export interface ExecutedTaskStatus {
  id: string;
  type: string;
  status: "completed" | "failed" | "skipped";
  message: string;
  outcome?: "created" | "modified" | "skipped" | "not_found";
}

export interface ExecutionResult {
  success: boolean;
  message: string;
  tasks: ExecutedTaskStatus[];
  createdFiles: string[];
  modifiedFiles: string[];
  skippedFiles: string[];
  failedFiles: string[];
  notFoundFiles: string[];
}

interface ExecutableTask {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  status?: string;
}

interface ExecutablePlan {
  tasks: ExecutableTask[];
  goal?: string;
}

const HEALTH_METHOD_MARKER = "health(): string";
const HEALTH_METHOD_SNIPPET = `\n  public health(): string {\n    return "ok";\n  }\n`;

function outcomeOf(result: ExecutedTaskStatus): "created" | "modified" | "skipped" | "not_found" | "failed" {
  if (result.outcome) return result.outcome;
  if (result.status === "completed") return "created";
  if (result.status === "skipped") return "skipped";
  return "failed";
}

function classNameFor(segment: string): string {
  const name = segment
    .split(/[-_]/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

  return name || "Module";
}

function functionNameFor(segment: string): string {
  const className = classNameFor(segment);

  return className.charAt(0).toLowerCase() + className.slice(1);
}

function entityNameFor(template: string, moduleName: string): string {
  switch (template) {
    case "repository":
      return `${classNameFor(moduleName)}Repository`;
    case "controller":
      return `${classNameFor(moduleName)}Controller`;
    case "agent":
      return `${classNameFor(moduleName)}Agent`;
    case "middleware":
      return `${functionNameFor(moduleName)}Middleware`;
    case "service":
    default:
      return `${classNameFor(moduleName)}Service`;
  }
}

function moduleSource(template: string, outputPath: string): string {
  const moduleName = path.basename(path.dirname(outputPath));

  switch (template) {
    case "repository":
      return `export class ${classNameFor(moduleName)}Repository {}\n`;
    case "controller":
      return `export class ${classNameFor(moduleName)}Controller {}\n`;
    case "agent":
      return `export class ${classNameFor(moduleName)}Agent {}\n`;
    case "middleware":
      return `export function ${functionNameFor(moduleName)}Middleware() {}\n`;
    case "service":
    default: {
      const className = classNameFor(moduleName);

      return (
        `import { ${className}ServiceOptions } from "./types";\n` +
        `import { ${className}ServiceContract } from "./contracts";\n\n` +
        `export class ${className}Service implements ${className}ServiceContract {\n` +
        `  configure(options: ${className}ServiceOptions): void {}\n` +
        `}\n`
      );
    }
  }
}

function typesSource(moduleName: string): string {
  const className = classNameFor(moduleName);

  return (
    `export interface ${className}ServiceOptions {\n` +
    `  name: string;\n` +
    `}\n`
  );
}

function contractsSource(moduleName: string): string {
  const className = classNameFor(moduleName);

  return (
    `import { ${className}ServiceOptions } from "./types";\n\n` +
    `export interface ${className}ServiceContract {\n` +
    `  configure(options: ${className}ServiceOptions): void;\n` +
    `}\n`
  );
}

function testSource(template: string, moduleName: string): string {
  const entity = entityNameFor(template, moduleName);

  if (template === "middleware") {
    return (
      `import { ${entity} } from "./index";\n\n` +
      `describe("${entity}", () => {\n` +
      `  it("is a function", () => {\n` +
      `    expect(typeof ${entity}).toBe("function");\n` +
      `  });\n` +
      `});\n`
    );
  }

  return (
    `import { ${entity} } from "./index";\n\n` +
    `describe("${entity}", () => {\n` +
    `  it("can be constructed", () => {\n` +
    `    expect(new ${entity}()).toBeInstanceOf(${entity});\n` +
    `  });\n` +
    `});\n`
  );
}

function readmeSource(template: string, moduleName: string): string {
  const entity = entityNameFor(template, moduleName);
  const title = `${classNameFor(moduleName)} ${classNameFor(template)}`;

  return `# ${title}\n\nGenerated ${template} for \`${moduleName}\`. Exposes \`${entity}\`.\n`;
}

function contentFor(template: string, outputPath: string): string {
  const moduleName = path.basename(path.dirname(outputPath));
  const fileName = path.basename(outputPath);

  if (fileName === "README.md") {
    return readmeSource(template, moduleName);
  }

  if (fileName === "types.ts") {
    return typesSource(moduleName);
  }

  if (fileName === "contracts.ts") {
    return contractsSource(moduleName);
  }

  if (fileName.endsWith(".test.ts")) {
    return testSource(template, moduleName);
  }

  return moduleSource(template, outputPath);
}

export class ArkosExecutor {
  async execute(plan: unknown): Promise<ExecutionResult> {
    const executablePlan = plan as ExecutablePlan;
    const tasks = executablePlan.tasks ?? [];
    const isModifyGoal = /^modify\b/i.test(String(executablePlan.goal ?? "").trim());
    const results: ExecutedTaskStatus[] = [];

    for (const task of tasks) {
      const result = this.runTask(task, tasks, isModifyGoal);
      results.push(result);
      task.status = result.status;
    }

    const success = results.every(result => result.status === "completed" || result.status === "skipped");

    const resultById = new Map(results.map(result => [result.id, result]));
    const outputOf = (task: ExecutableTask): string => String(task.payload.output ?? "");
    const fileTasks = tasks.filter(task => task.type === "GENERATE_FILE");

    const filesWithOutcome = (outcome: ReturnType<typeof outcomeOf>): string[] =>
      fileTasks
        .filter(task => outcomeOf(resultById.get(task.id)!) === outcome)
        .map(outputOf);

    const createdFiles = filesWithOutcome("created");
    const modifiedFiles = filesWithOutcome("modified");
    const skippedFiles = filesWithOutcome("skipped");
    const notFoundFiles = filesWithOutcome("not_found");
    const failedFiles = filesWithOutcome("failed");

    return {
      success,
      message: success ? "Execution completed." : "One or more tasks failed.",
      tasks: results,
      createdFiles,
      modifiedFiles,
      skippedFiles,
      failedFiles,
      notFoundFiles
    };
  }

  private runTask(task: ExecutableTask, allTasks: ExecutableTask[], isModifyGoal: boolean): ExecutedTaskStatus {
    try {
      switch (task.type) {
        case "CREATE_DIRECTORY":
          return this.createDirectory(task);
        case "GENERATE_FILE":
          return this.generateFile(task, isModifyGoal);
        case "REGISTER_EXPORT":
          return this.registerExport(task, allTasks);
        case "VALIDATE":
          return this.runValidation(task, allTasks);
        default:
          return {
            id: task.id,
            type: task.type,
            status: "failed",
            message: `Unsupported task type: ${task.type}`
          };
      }
    } catch (error) {
      return {
        id: task.id,
        type: task.type,
        status: "failed",
        message: error instanceof Error ? error.message : String(error)
      };
    }
  }

  private createDirectory(task: ExecutableTask): ExecutedTaskStatus {
    const target = path.resolve(process.cwd(), String(task.payload.path));

    fs.mkdirSync(target, { recursive: true });

    return {
      id: task.id,
      type: task.type,
      status: "completed",
      message: `Directory ready: ${target}`
    };
  }

  private generateFile(task: ExecutableTask, isModifyGoal: boolean): ExecutedTaskStatus {
    const outputPath = String(task.payload.output);
    const template = String(task.payload.template ?? "module");
    const target = path.resolve(process.cwd(), outputPath);

    fs.mkdirSync(path.dirname(target), { recursive: true });

    if (isModifyGoal && path.basename(outputPath) === "index.ts") {
      return this.modifyIndexFile(task, target);
    }

    if (fs.existsSync(target)) {
      return {
        id: task.id,
        type: task.type,
        status: "skipped",
        message: `SKIPPED_ALREADY_EXISTS: ${target}`,
        outcome: "skipped"
      };
    }

    fs.writeFileSync(target, contentFor(template, outputPath), "utf8");

    return {
      id: task.id,
      type: task.type,
      status: "completed",
      message: `File ready: ${target}`,
      outcome: "created"
    };
  }

  private modifyIndexFile(task: ExecutableTask, target: string): ExecutedTaskStatus {
    if (!fs.existsSync(target)) {
      return {
        id: task.id,
        type: task.type,
        status: "failed",
        message: `TARGET_NOT_FOUND: ${target}`,
        outcome: "not_found"
      };
    }

    const existing = fs.readFileSync(target, "utf8");

    if (existing.includes(HEALTH_METHOD_MARKER)) {
      return {
        id: task.id,
        type: task.type,
        status: "skipped",
        message: `Modification already applied: ${target}`,
        outcome: "skipped"
      };
    }

    const insertAt = existing.lastIndexOf("}");

    if (insertAt === -1) {
      return {
        id: task.id,
        type: task.type,
        status: "failed",
        message: `Unable to locate insertion point in ${target}`
      };
    }

    const updated = existing.slice(0, insertAt) + HEALTH_METHOD_SNIPPET + existing.slice(insertAt);

    fs.writeFileSync(target, updated, "utf8");

    return {
      id: task.id,
      type: task.type,
      status: "completed",
      message: `File modified: ${target}`,
      outcome: "modified"
    };
  }

  private registerExport(task: ExecutableTask, allTasks: ExecutableTask[]): ExecutedTaskStatus {
    const targetPath = String(task.payload.target);
    const target = path.resolve(process.cwd(), targetPath);

    const generateTask = allTasks.find(candidate => candidate.type === "GENERATE_FILE");

    if (!generateTask) {
      return {
        id: task.id,
        type: task.type,
        status: "failed",
        message: "No generated file to register."
      };
    }

    const outputPath = String(generateTask.payload.output);
    const moduleName = path.basename(path.dirname(outputPath));
    const exportLine = `export * from "./${moduleName}";`;

    fs.mkdirSync(path.dirname(target), { recursive: true });

    const existing = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";

    if (!existing.includes(exportLine)) {
      const separator = existing.length && !existing.endsWith("\n") ? "\n" : "";
      fs.writeFileSync(target, `${existing}${separator}${exportLine}\n`, "utf8");
    }

    return {
      id: task.id,
      type: task.type,
      status: "completed",
      message: `Export registered in ${target}`
    };
  }

  private runValidation(task: ExecutableTask, allTasks: ExecutableTask[]): ExecutedTaskStatus {
    const priorFailed = allTasks
      .filter(candidate => candidate !== task)
      .some(candidate => candidate.status === "failed");

    if (priorFailed) {
      return {
        id: task.id,
        type: task.type,
        status: "failed",
        message: "Validation failed: a prior task did not complete."
      };
    }

    return {
      id: task.id,
      type: task.type,
      status: "completed",
      message: "Validation passed."
    };
  }
}
