import { Compiler } from "@arkos/compiler";
import { Linter } from "@arkos/linter";
import { Formatter } from "@arkos/formatter";
import { TestRunner } from "@arkos/test-runner";
import { SecurityScanner } from "@arkos/security";
import { Git } from "@arkos/git";

export interface RuntimeReport {
  success:boolean;
  compile:boolean;
  lint:boolean;
  format:boolean;
  tests:boolean;
  security:boolean;
  git:boolean;
  durationMs:number;
}

export class Runtime{
  async execute():Promise<RuntimeReport>{
    const started=Date.now();

    const compile=new Compiler().compile();
    const lint=new Linter().run();
    const format=new Formatter().run();
    const tests=new TestRunner().run();
    const security=new SecurityScanner().run();
    const git=new Git().status();

    return{
      success:compile.success&&lint.success&&format.success&&tests.success&&security.success&&git.success,
      compile:compile.success,
      lint:lint.success,
      format:format.success,
      tests:tests.success,
      security:security.success,
      git:git.success,
      durationMs:Date.now()-started
    };
  }
}
