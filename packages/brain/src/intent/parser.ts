import { tokenize } from "./tokenizer";
import { Intent } from "./intent";
import { validateGrammar } from "./grammar";

export function parseIntent(input: string): Intent {
  const tokens = tokenize(input);

  validateGrammar(tokens);

  return {
    action: tokens[1],
    resource: tokens[2],
    name: tokens[3],
  };
}
