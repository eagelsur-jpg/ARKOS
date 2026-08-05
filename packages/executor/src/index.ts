import fs from "node:fs";
import path from "node:path";

export interface ExecutedTaskStatus {
  id: string;
  type: string;
  status: "completed" | "failed";
  message: string;
}

export interface ExecutionResult {
  success: boolean;
  message: string;
  tasks: ExecutedTaskStatus[];
}

interface ExecutableTask {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  status?: string;
}

interface ExecutablePlan {
  tasks: ExecutableTask[];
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
    default:
      return `export class ${classNameFor(moduleName)}Service {}\n`;
  }
}

export class ArkosExecutor {
  async execute(plan: unknown): Promise<ExecutionResult> {
    const executablePlan = plan as ExecutablePlan;
    const tasks = executablePlan.tasks ?? [];
    const results: ExecutedTaskStatus[] = [];

    for (const task of tasks) {
      const result = this.runTask(task, tasks);
      results.push(result);
      task.status = result.status;
    }

    const success = results.every(result => result.status === "completed");

    return {
      success,
      message: success ? "Execution completed." : "One or more tasks failed.",
      tasks: results
    };
  }

  private runTask(task: ExecutableTask, allTasks: ExecutableTask[]): ExecutedTaskStatus {
    try {
      switch (task.type) {
        case "CREATE_DIRECTORY":
          return this.createDirectory(task);
        case "GENERATE_FILE":
          return this.generateFile(task);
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

  private generateFile(task: ExecutableTask): ExecutedTaskStatus {
    const outputPath = String(task.payload.output);
    const template = String(task.payload.template ?? "module");
    const target = path.resolve(process.cwd(), outputPath);

    fs.mkdirSync(path.dirname(target), { recursive: true });

    if (!fs.existsSync(target)) {
      fs.writeFileSync(target, moduleSource(template, outputPath), "utf8");
    }

    return {
      id: task.id,
      type: task.type,
      status: "completed",
      message: `File ready: ${target}`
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
