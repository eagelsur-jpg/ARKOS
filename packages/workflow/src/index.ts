import fs from "fs";

export interface Workflow {
  name: string;
  steps: string[];
}

export function loadWorkflow(name: string): Workflow {
  const path = `workflows/${name}.json`;

  const raw = fs.readFileSync(path, "utf8");

  return JSON.parse(raw);
}
