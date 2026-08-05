export interface LearningRecord {
  goal: string;
  success: boolean;
  timestamp: Date;
}

export interface LearningReport {
  lessonsLearned: string[];
  repeatedFailures: string[];
  recommendations: string[];
}

interface ReflectableReport {
  executionSuccess: boolean;
  validationSuccess: boolean;
  tasksFailed: number;
  confidenceScore: number;
  improvementSuggestions: string[];
  generatedFiles: string[];
  skippedFiles: string[];
  modifiedFiles: string[];
}

export class ArkosLearning {
  private readonly history: LearningRecord[] = [];

  record(entry: LearningRecord) {
    this.history.push(entry);
  }

  historyLog() {
    return [...this.history];
  }

  learn(reflection: ReflectableReport): LearningReport {
    const lessonsLearned: string[] = [];
    const repeatedFailures: string[] = [];
    const recommendations: string[] = [...reflection.improvementSuggestions];

    if (reflection.executionSuccess && reflection.validationSuccess) {
      lessonsLearned.push("This plan and template combination executed and validated cleanly.");
    } else {
      lessonsLearned.push("Execution or validation did not fully succeed; this goal needs a revised plan before it is safe to repeat.");
    }

    if (reflection.generatedFiles.length > 1) {
      lessonsLearned.push(
        `Multi-file generation produced ${reflection.generatedFiles.length} files: ${reflection.generatedFiles.join(", ")}.`
      );
    }

    if (reflection.skippedFiles.length > 0) {
      lessonsLearned.push("Existing implementation preserved.");
    }

    if (reflection.modifiedFiles.length > 0) {
      lessonsLearned.push("Safe incremental modification succeeded.");
    }

    if (reflection.tasksFailed > 0) {
      repeatedFailures.push(
        `${reflection.tasksFailed} task(s) failed in this run; repeating the same goal unchanged risks the same failure.`
      );
    }

    if (reflection.confidenceScore < 0.75) {
      recommendations.push(
        `Confidence score ${reflection.confidenceScore} is below the 0.75 reliability threshold; review before retrying.`
      );
    }

    return { lessonsLearned, repeatedFailures, recommendations };
  }
}
