import { tokenize } from "./tokenizer";
import { Intent } from "./intent";

export function parseIntent(input: string): Intent {
  const tokens = tokenize(input);

  if (tokens.length < 4) {
    throw new Error(
      "Invalid command. Expected: arkos <action> <resource> <name>"
    );
  }

  return {
    action: tokens[1],
    resource: tokens[2],
    name: tokens[3],
  };
}
