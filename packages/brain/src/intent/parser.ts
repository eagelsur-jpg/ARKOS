import { tokenize } from "./tokenizer";
import { Intent } from "./intent";
import { validateGrammar } from "./grammar";

const KNOWN_RESOURCES = ["service", "agent", "repository", "controller", "middleware"];

function resolveResource(words: string[]): string {
  const candidate = words[1];

  if (candidate && KNOWN_RESOURCES.includes(candidate)) {
    return candidate;
  }

  return words.includes("agent") ? "agent" : "service";
}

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

  const resource = resolveResource(words);

  const name = words.at(-1) ?? "app";

  return {
    action,
    resource,
    name,
  };
}
