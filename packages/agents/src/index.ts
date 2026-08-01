import type { ExecutionContext } from "@arkos/runtime";

export interface AgentResult<T = unknown> {
  success: boolean;
  output?: T;
  error?: Error;
}

export interface Agent {
  readonly id: string;
  readonly name: string;

  execute(
    context: ExecutionContext,
    input?: unknown,
  ): Promise<AgentResult> | AgentResult;
}

export class AgentRegistry {
  private readonly agents = new Map<string, Agent>();

  register(agent: Agent): void {
    this.agents.set(agent.id, agent);
  }

  unregister(id: string): void {
    this.agents.delete(id);
  }

  get(id: string): Agent | undefined {
    return this.agents.get(id);
  }

  list(): Agent[] {
    return [...this.agents.values()];
  }

  async execute(
    id: string,
    context: ExecutionContext,
    input?: unknown,
  ): Promise<AgentResult> {
    const agent = this.get(id);

    if (!agent) {
      return {
        success: false,
        error: new Error(`Agent '${id}' not found`),
      };
    }

    return await agent.execute(context, input);
  }
}

export const agentRegistry = new AgentRegistry();
