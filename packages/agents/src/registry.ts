export interface Agent {
  execute(...args: unknown[]): Promise<unknown>;
}

const registry = new Map<string, Agent>();

export function registerAgent(name: string, agent: Agent) {
  registry.set(name, agent);
}

export function getAgent(name: string): Agent {
  const agent = registry.get(name);

  if (!agent) {
    throw new Error(`Agent '${name}' not found`);
  }

  return agent;
}
