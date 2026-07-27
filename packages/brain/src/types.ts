export interface BrainRequest {
  intent: string;
  context?: Record<string, unknown>;
}
