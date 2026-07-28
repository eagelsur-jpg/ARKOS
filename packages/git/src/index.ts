import { spawnSync } from "node:child_process";

export interface GitResult{
  success:boolean;
  stdout:string;
  stderr:string;
}

export class Git{
  status():GitResult{
    const r=spawnSync("git",["status","--short"],{encoding:"utf8"});
    return{
      success:r.status===0,
      stdout:r.stdout??"",
      stderr:r.stderr??""
    };
  }
}
