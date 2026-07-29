export const COMMAND_PREFIX = "arkos";

export const SUPPORTED_ACTIONS = [
  "make",
  "generate",
  "create",
];

export function validateGrammar(tokens: string[]): void {
  if (tokens.length < 4) {
    throw new Error(
      "Invalid command. Expected: arkos <action> <resource> <name>"
    );
  }

  if (tokens[0] !== COMMAND_PREFIX) {
    throw new Error(`Command must start with '${COMMAND_PREFIX}'.`);
  }

  if (!SUPPORTED_ACTIONS.includes(tokens[1])) {
    throw new Error(`Unsupported action: ${tokens[1]}`);
  }
}
