export interface Task {
  name: string;
  run(): Promise<void>;
}

export class TaskRunner {
  async execute(task: Task) {
    console.log(`▶ Running: ${task.name}`);
    await task.run();
    console.log(`✔ Finished: ${task.name}`);
  }
}
