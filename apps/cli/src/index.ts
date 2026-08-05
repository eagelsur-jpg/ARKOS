#!/usr/bin/env node

import { Command } from "commander";
import fs from "node:fs";
import path from "node:path";
import { ArkosCore } from "@arkos/core";
import { loadWorkflow } from "@arkos/workflow";
import { Brain, traceEntity, think } from "@arkos/brain";
import { executePlan } from "@arkos/generator";
import { RepositorySymbolIndex } from "@arkos/repository";

const program = new Command();
const core = new ArkosCore();

program
  .name("arkos")
  .version("0.2.0");

program
  .command("doctor")
  .action(async () => {
    const status = core.doctor();
    const brain = new Brain();
    const understanding = await brain.inspect();
    const { projectMap, architectureHealth, technicalDebt, safeRefactorPlans } = understanding;

    console.log("\n🚀 ARKOS Doctor\n");

    console.log("Repository Status\n");
    console.log(status.git ? "✓ Git" : "✗ Git");
    console.log(status.typescript ? "✓ TypeScript" : "✗ TypeScript");
    console.log(status.workspace ? "✓ Workspace" : "✗ Workspace");
    console.log(status.cli ? "✓ CLI" : "✗ CLI");
    console.log("");
    console.log(status.healthy ? "✅ System Healthy" : "❌ System Broken");

    console.log("\nArchitecture Health\n");
    console.log(`Score: ${architectureHealth.score} (${architectureHealth.grade})`);

    console.log("\nCritical Problems\n");
    const criticalProblems: string[] = [];
    projectMap.circularDependencies.forEach(cycle =>
      criticalProblems.push(`Circular dependency: ${cycle.join(" → ")}`)
    );
    projectMap.layerViolations.forEach(v =>
      criticalProblems.push(`Layer violation: ${v.from} → ${v.to} (${v.reason})`)
    );
    if (criticalProblems.length) {
      criticalProblems.forEach(problem => console.log(`✗ ${problem}`));
    } else {
      console.log("✓ none");
    }

    console.log("\nWarnings\n");
    const warnings: string[] = [];
    projectMap.orphanPackages.forEach(name => warnings.push(`Orphan package: @arkos/${name}`));
    projectMap.deadExports.forEach(deadExport =>
      warnings.push(`Dead export: ${deadExport.export} in ${deadExport.package}`)
    );
    technicalDebt.findings
      .filter(finding => finding.category !== "dead-code")
      .forEach(finding => warnings.push(`${finding.category}: ${finding.package} — ${finding.detail}`));
    if (warnings.length) {
      warnings.forEach(warning => console.log(`⚠ ${warning}`));
    } else {
      console.log("✓ none");
    }

    console.log("\nSuggested Fix Order\n");
    if (!safeRefactorPlans.length) {
      console.log("✓ none");
    } else {
      const priorityOrder: Array<"high" | "medium" | "low"> = ["high", "medium", "low"];
      const ordered = priorityOrder.flatMap(priority =>
        safeRefactorPlans.filter(plan => plan.priority === priority)
      );
      ordered.forEach((plan, i) =>
        console.log(`${i + 1}. [${plan.priority.toUpperCase()}] ${plan.title} (risk: ${plan.risk.toUpperCase()})`)
      );
    }

    console.log("\nEstimated Overall Risk\n");
    const riskRank: Record<"low" | "medium" | "high", number> = { low: 1, medium: 2, high: 3 };
    const overallRisk = safeRefactorPlans.reduce<"low" | "medium" | "high">(
      (worst, plan) => (riskRank[plan.risk] > riskRank[worst] ? plan.risk : worst),
      "low"
    );
    console.log(overallRisk.toUpperCase());
  });

program
  .command("analyze [dir]")
  .action((dir = ".") => {
    const index = new RepositorySymbolIndex();
    const result = index.build(path.resolve(process.cwd(), dir));

    console.log("\n📦 Repository Analysis\n");
    console.log("Packages:", result.packageCount());
    console.log("Files:", result.fileCount());
    console.log("Symbols:", result.symbolCount());
    console.log("Relationships:", result.relationshipCount());
  });

program
  .command("run <workflow>")
  .action((workflowName) => {
    const workflow = loadWorkflow(workflowName);

    console.log(`\n🚀 ${workflow.name}\n`);

    for (const step of workflow.steps) {
      console.log(`▶ ${step}`);
      console.log(`✔ ${step}\n`);
    }

    console.log("🎉 Workflow completed");
  });


program
  .command("ask <goal>")
  .action(async (goal) => {
    const brain = new Brain();

    const result = await brain.reason({
      goal,
    });

    console.log("\n🧠 Brain Reasoning\n");
    console.log(JSON.stringify(result.plan, null, 2));

    console.log("\n⚙️  Execution\n");
    console.log(result.execution?.success ? "✓ Success" : "✗ Failed");
    console.log(result.execution?.message ?? "No execution result.");
    console.log(`Created: ${result.execution?.createdFiles.join(", ") || "none"}`);
    console.log(`Modified: ${result.execution?.modifiedFiles.join(", ") || "none"}`);
    console.log(`Skipped: ${result.execution?.skippedFiles.join(", ") || "none"}`);
    console.log(`Failed: ${result.execution?.failedFiles.join(", ") || "none"}`);

    console.log("\n🔎 Validation\n");
    console.log(result.validation?.valid ? "✓ Valid" : "✗ Invalid");
    if (result.validation?.missingFiles.length) {
      console.log("Missing files:", result.validation.missingFiles.join(", "));
    }
    if (result.validation?.failedActions.length) {
      console.log("Failed actions:", result.validation.failedActions.join(", "));
    }
    if (result.validation?.invalidOutputs.length) {
      console.log("Invalid outputs:", result.validation.invalidOutputs.join(", "));
    }

    console.log("\n🪞 Reflection\n");
    console.log(result.reflection?.executionSuccess ? "✓ Execution succeeded" : "✗ Execution did not succeed");
    console.log(result.reflection?.validationSuccess ? "✓ Validation succeeded" : "✗ Validation did not succeed");
    console.log(`Tasks completed: ${result.reflection?.tasksCompleted ?? 0}`);
    console.log(`Tasks failed: ${result.reflection?.tasksFailed ?? 0}`);
    console.log(`Generated files: ${result.reflection?.generatedFiles.join(", ") || "none"}`);
    console.log(`Modified files: ${result.reflection?.modifiedFiles.join(", ") || "none"}`);
    console.log(`Skipped files: ${result.reflection?.skippedFiles.join(", ") || "none"}`);
    console.log(`Execution time: ${result.reflection?.executionTime ?? 0}ms`);
    console.log(`Confidence score: ${result.reflection?.confidenceScore ?? 0}`);
    console.log(`Improvement suggestions: ${result.reflection?.improvementSuggestions.join("; ")}`);

    console.log("\n📚 Learning\n");
    console.log(`Lessons learned: ${result.learning?.lessonsLearned.join("; ")}`);
    console.log(`Repeated failures: ${result.learning?.repeatedFailures.length ? result.learning.repeatedFailures.join("; ") : "none"}`);
    console.log(`Recommendations: ${result.learning?.recommendations.join("; ")}`);

    if (result.previousLessons?.length) {
      console.log("\nPrevious lessons applied:\n");
      result.previousLessons.forEach((lesson, i) => {
        console.log(`${i + 1}. ${lesson.lessonsLearned.join("; ")}`);
      });
    }
  });

program
  .command("make <resource> <name>")
  .action(async (resource, name) => {
    const brain = new Brain();

    const plan = brain.think({
      intent: `arkos make ${resource} ${name}`,
    });

    await executePlan(plan);

    console.log(`\n✅ Generated ${resource}: ${name}`);
  });


const RESOURCE_KINDS = ["service", "repository", "controller", "agent", "middleware"];

function pluralizeResourceKind(resource: string): string {
  return resource === "repository" ? "repositories" : `${resource}s`;
}

function countResourceInstances(resource: string): number {
  const dir = path.join(process.cwd(), "packages", pluralizeResourceKind(resource));

  if (!fs.existsSync(dir)) return 0;

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .length;
}

function renderCycle(cycle: string[]): string[] {
  const lines: string[] = [cycle[0]];
  let indent = 0;

  for (let i = 1; i < cycle.length; i++) {
    indent = i === 1 ? 1 : indent + 5;
    lines.push(`${" ".repeat(indent)}└── ${cycle[i]}`);
  }

  return lines;
}

program
  .command("inspect")
  .action(async () => {
    const brain = new Brain();
    const understanding = await brain.inspect();
    const projectMap = understanding.projectMap;

    const packageCount = projectMap.packages.filter(p => p.kind === "package").length;
    const appCount = projectMap.packages.filter(p => p.kind === "app").length;

    console.log("\nProject Summary\n");
    console.log(`Architecture: ${projectMap.architecture}`);
    console.log(`Language: ${understanding.languages[0] ?? "Unknown"}`);
    console.log(`Packages: ${packageCount}`);
    console.log(`Apps: ${appCount}`);
    console.log("");

    for (const resource of RESOURCE_KINDS) {
      const label = pluralizeResourceKind(resource);
      console.log(`${label.charAt(0).toUpperCase() + label.slice(1)}: ${countResourceInstances(resource)}`);
    }

    console.log("");
    console.log(`Circular dependencies: ${projectMap.circularDependencies.length}`);

    console.log("\nOrphan packages:");
    if (projectMap.orphanPackages.length) {
      projectMap.orphanPackages.forEach(name => console.log(`- ${name}`));
    } else {
      console.log("none");
    }

    console.log("\nRecommendations:");
    if (projectMap.recommendations.length) {
      projectMap.recommendations.forEach(rec => console.log(`- ${rec}`));
    } else {
      console.log("none");
    }

    console.log("\nInternal Dependency Graph\n");
    for (const entry of projectMap.internalDependencyGraph) {
      if (!entry.dependencies.length) continue;

      console.log(entry.package);
      entry.dependencies.forEach((dep, i) => {
        const branch = i === entry.dependencies.length - 1 ? "└─" : "├─";
        console.log(` ${branch} ${dep}`);
      });
      console.log("");
    }

    console.log("\nCircular Dependencies\n");
    if (!projectMap.circularDependencies.length) {
      console.log("✓ none");
    } else {
      projectMap.circularDependencies.forEach(cycle => {
        renderCycle(cycle).forEach(line => console.log(line));
        console.log("");
      });
    }

    console.log("\nOrphan Packages\n");
    if (!projectMap.orphanPackages.length) {
      console.log("✓ none");
    } else {
      projectMap.orphanPackages.forEach(name => console.log(`- @arkos/${name}`));
    }

    console.log("\nLayer Violations\n");
    if (!projectMap.layerViolations.length) {
      console.log("✓ none");
    } else {
      projectMap.layerViolations.forEach(violation => {
        console.log(violation.from);
        console.log(` └── ${violation.to}`);
        console.log(`     reason: ${violation.reason}`);
        console.log("");
      });
    }

    console.log("\nDead Exports\n");
    if (!projectMap.deadExports.length) {
      console.log("✓ none");
    } else {
      const grouped = new Map<string, string[]>();
      projectMap.deadExports.forEach(deadExport => {
        if (!grouped.has(deadExport.package)) grouped.set(deadExport.package, []);
        grouped.get(deadExport.package)!.push(deadExport.export);
      });

      let first = true;
      for (const [pkg, names] of grouped) {
        if (!first) console.log("");
        first = false;
        console.log(pkg);
        names.forEach(name => console.log(`  └── ${name}`));
      }
    }

    console.log("\nEntry Points\n");
    if (!projectMap.entryPoints.length) {
      console.log("✓ none");
    } else {
      projectMap.entryPoints.forEach((entry, i) => {
        if (i > 0) console.log("");
        console.log(entry.package);
        entry.files.forEach(file => console.log(`  • ${file}`));
      });
    }

    console.log("\nPackage Statistics\n");
    if (!projectMap.packageStatistics.length) {
      console.log("✓ none");
    } else {
      projectMap.packageStatistics.forEach((stat, i) => {
        if (i > 0) console.log("");
        console.log(stat.package);
        console.log("");
        console.log(`TS Files: ${stat.tsFiles}`);
        console.log(`Tests: ${stat.testFiles}`);
        console.log(`Exports: ${stat.exports}`);
        console.log(`Imports: ${stat.imports}`);
        console.log(`Lines: ${stat.sourceLines}`);
        console.log(`Folders: ${stat.folders}`);
      });
    }

    console.log("\nArchitecture Health\n");
    console.log(`Score: ${understanding.architectureHealth.score}`);
    console.log(`Grade: ${understanding.architectureHealth.grade}`);
    console.log("\nFindings\n");
    if (!understanding.architectureHealth.findings.length) {
      console.log("✓ none");
    } else {
      understanding.architectureHealth.findings.forEach(finding => console.log(`• ${finding}`));
    }

    console.log("\nArchitecture Recommendations\n");
    if (!understanding.architectureRecommendations.length) {
      console.log("✓ none");
    } else {
      const priorities: Array<"high" | "medium" | "low"> = ["high", "medium", "low"];
      let first = true;
      for (const priority of priorities) {
        const items = understanding.architectureRecommendations.filter(rec => rec.priority === priority);
        if (!items.length) continue;

        if (!first) console.log("");
        first = false;

        console.log(priority.toUpperCase());
        console.log("");
        items.forEach(item => console.log(item.description));
      }
    }

    console.log("\nRefactoring Opportunities\n");
    if (!understanding.refactoringOpportunities.length) {
      console.log("✓ none");
    } else {
      const priorities: Array<"high" | "medium" | "low"> = ["high", "medium", "low"];
      let first = true;
      for (const priority of priorities) {
        const items = understanding.refactoringOpportunities.filter(op => op.priority === priority);
        if (!items.length) continue;

        if (!first) console.log("");
        first = false;

        console.log(priority.toUpperCase());
        items.forEach(item => {
          console.log("");
          console.log(item.title);
          console.log("");
          console.log("Impact");
          console.log("");
          console.log(item.estimatedImpact);
          console.log("");
          console.log("Actions");
          console.log("");
          item.actions.forEach((action, i) => console.log(`${i + 1} ${action}`));
        });
      }
    }

    console.log("\nTechnical Debt\n");
    if (!understanding.technicalDebt.findings.length) {
      console.log("✓ none");
    } else {
      understanding.technicalDebt.findings.forEach(finding => {
        console.log(`${finding.package} [${finding.category}]`);
        console.log(`  └── ${finding.detail}`);
      });
    }

    console.log("\nSafe Refactor Plans\n");
    if (!understanding.safeRefactorPlans.length) {
      console.log("✓ none");
    } else {
      understanding.safeRefactorPlans.forEach((plan, i) => {
        if (i > 0) console.log("");
        console.log(`${plan.priority.toUpperCase()} — ${plan.title}`);
        console.log("");
        console.log(`Risk: ${plan.risk.toUpperCase()}`);
        console.log(plan.riskExplanation);
        console.log("");
        console.log("Steps");
        console.log("");
        plan.steps.forEach((step, idx) => {
          console.log(`${idx + 1}. ${step.action}`);
          if (step.files.length) console.log(`   files: ${step.files.join(", ")}`);
          console.log(`   reason: ${step.reason}`);
          console.log(`   expected impact: ${step.expectedImpact}`);
        });
      });
    }
  });



program
  .command("explain")
  .action(async () => {
    const brain = new Brain();
    const understanding = await brain.inspect();
    const { projectMap, architectureHealth, architectureRecommendations, technicalDebt, safeRefactorPlans } = understanding;

    const priorityOrder: Array<"high" | "medium" | "low"> = ["high", "medium", "low"];
    const pickByPriority = <T extends { priority: "high" | "medium" | "low" }>(items: T[]): T | undefined =>
      priorityOrder.map(p => items.find(item => item.priority === p)).find(Boolean);

    console.log("\n🧭 ARKOS Explain\n");

    console.log("What ARKOS understands about the project\n");
    console.log(understanding.summary);

    console.log("\nBiggest architecture issues\n");
    const issues: string[] = [];
    if (projectMap.circularDependencies.length) issues.push(`${projectMap.circularDependencies.length} circular dependency chain(s)`);
    if (projectMap.layerViolations.length) issues.push(`${projectMap.layerViolations.length} layer violation(s)`);
    if (projectMap.orphanPackages.length) issues.push(`${projectMap.orphanPackages.length} orphan package(s)`);
    if (projectMap.deadExports.length) issues.push(`${projectMap.deadExports.length} dead export(s)`);
    if (issues.length) {
      issues.forEach(issue => console.log(`- ${issue}`));
    } else {
      console.log("✓ none");
    }

    console.log("\nWhy the architecture health has its current score\n");
    console.log(`Score: ${architectureHealth.score} (${architectureHealth.grade})`);
    if (architectureHealth.findings.length) {
      architectureHealth.findings.forEach(finding => console.log(`- ${finding}`));
    } else {
      console.log("No deductions; the score starts at 100 with nothing to subtract.");
    }

    console.log("\nTop technical debt\n");
    if (technicalDebt.findings.length) {
      technicalDebt.findings.slice(0, 3).forEach(finding => {
        console.log(`${finding.package} [${finding.category}]: ${finding.detail}`);
      });
    } else {
      console.log("✓ none");
    }

    console.log("\nHighest priority recommendation\n");
    const topRecommendation = pickByPriority(architectureRecommendations);
    console.log(
      topRecommendation
        ? `[${topRecommendation.priority.toUpperCase()}] ${topRecommendation.description}`
        : "No recommendations; architecture is healthy."
    );

    console.log("\nHighest priority refactor plan\n");
    const topPlan = pickByPriority(safeRefactorPlans);
    if (topPlan) {
      console.log(`${topPlan.priority.toUpperCase()} — ${topPlan.title}`);
      console.log(`Risk: ${topPlan.risk.toUpperCase()} — ${topPlan.riskExplanation}`);
      topPlan.steps.forEach((step, i) => console.log(`${i + 1}. ${step.action} — ${step.reason}`));
    } else {
      console.log("No refactor plans; nothing to prioritize.");
    }
  });



program
  .command("trace <query>")
  .action(async (query: string) => {
    const brain = new Brain();
    const understanding = await brain.inspect();
    const trace = traceEntity(understanding.projectMap, query);

    console.log(`\n🔍 ARKOS Trace: ${query}\n`);

    if (!trace) {
      console.log(`✗ No package or export named "${query}" found in the project map.`);
      return;
    }

    console.log(`Matched: ${trace.matchedPackage}${trace.matchedExport ? ` (export: ${trace.matchedExport})` : ""}`);

    console.log("\nDependencies\n");
    console.log(trace.dependencies.length ? trace.dependencies.join(", ") : "✓ none");

    console.log("\nDependents\n");
    console.log(trace.dependents.length ? trace.dependents.join(", ") : "✓ none");

    console.log("\nInternal imports\n");
    console.log(trace.internalImports.length ? trace.internalImports.join(", ") : "✓ none");

    console.log("\nExport chain\n");
    console.log(trace.exportChain.length ? trace.exportChain.join(", ") : "✓ none");

    console.log("\nAffected packages\n");
    console.log(trace.affectedPackages.length ? trace.affectedPackages.join(", ") : "✓ none");

    console.log("\nArchitecture layer\n");
    console.log(trace.architectureLayer);
  });

program
  .command("think")
  .action(async () => {
    const brain = new Brain();
    const understanding = await brain.inspect();
    const result = think(understanding);

    console.log("\n🧠 ARKOS Think\n");

    console.log("Top Improvement\n");
    console.log(result.topImprovement);

    console.log("\nReason\n");
    console.log(result.reason);

    console.log("\nEstimated Impact\n");
    console.log(result.estimatedImpact);

    console.log("\nEstimated Risk\n");
    console.log(result.estimatedRisk);

    console.log("\nSuggested Refactor\n");
    if (result.suggestedRefactor.length) {
      result.suggestedRefactor.forEach((step, i) => console.log(`${i + 1}. ${step}`));
    } else {
      console.log("✓ none");
    }

    console.log("\nExpected Benefits\n");
    if (result.expectedBenefits.length) {
      result.expectedBenefits.forEach(benefit => console.log(`- ${benefit}`));
    } else {
      console.log("✓ none");
    }

    console.log("\nConfidence\n");
    console.log(`${result.confidence}%`);
  });

program
  .command("graph")
  .argument("<path>")
  .action((root:string)=>{
    const repo=new RepositorySymbolIndex().build(root);
    const g=repo.dependencyGraph();

    console.log("\n📦 Package Dependency Graph\n");

    for(const pkg of g.packages()){
      console.log(pkg);
      for(const dep of g.dependencies(pkg)){
        console.log(" ├── "+dep);
      }
      console.log();
    }
  });



program
  .command("callers")
  .argument("<symbol>")
  .argument("[root]", ".")
  .action((symbol:string,root:string)=>{
    const repo=new RepositorySymbolIndex().build(root);
    console.log("DEBUG symbol =", JSON.stringify(symbol));
const callers=repo.callersOf(symbol);
console.log("DEBUG found =", callers.length);

    console.log(`\n📥 Callers of ${symbol}\n`);

    if(!callers.length){
      console.log("No callers found.");
      return;
    }

    for(const r of callers){
      console.log(r.from);
    }
  });

program
  .command("callees")
  .argument("<symbol>")
  .argument("[root]", ".")
  .action((symbol:string,root:string)=>{
    const repo=new RepositorySymbolIndex().build(root);
    console.log("DEBUG symbol =", JSON.stringify(symbol));
const callees=repo.calleesOf(symbol);
console.log("DEBUG found =", callees.length);

    console.log(`\n📤 Callees of ${symbol}\n`);

    if(!callees.length){
      console.log("No callees found.");
      return;
    }

    for(const r of callees){
      console.log(r.to);
    }
  });


program.parse();
