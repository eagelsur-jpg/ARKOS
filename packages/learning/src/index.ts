export interface LearningRecord {
  goal: string;
  success: boolean;
  timestamp: Date;
}

export class ArkosLearning {
  private readonly history: LearningRecord[] = [];

  record(entry: LearningRecord) {
    this.history.push(entry);
  }

  historyLog() {
    return [...this.history];
  }
}
