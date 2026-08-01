import { getAgent } from "./registry";

export async function runAgent(name: string) {
  const agent = getAgent(name);
  return await agent.execute();
}
