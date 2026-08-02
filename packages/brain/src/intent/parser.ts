import { tokenize } from "./tokenizer";
import { Intent } from "./intent";
import { validateGrammar } from "./grammar";

export function parseIntent(input: string): Intent {
  // Legacy CLI syntax:
  // arkos make service auth
  if (input.startsWith("arkos ")) {
    const tokens = tokenize(input);

    validateGrammar(tokens);

    return {
      action: tokens[1],
      resource: tokens[2],
      name: tokens[3],
    };
  }

  // AI goal syntax:
  // build payment api
  // create auth service
  const words = tokenize(input);

  const action =
    words[0] === "build" || words[0] === "create"
      ? "make"
      : "make";

  const resource =
    words.includes("agent")
      ? "agent"
      : "service";

  const name = words.at(-1) ?? "app";

  return {
    action,
    resource,
    name,
  };
}
