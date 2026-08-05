import { tokenize } from "./tokenizer";
import { Intent } from "./intent";
import { validateGrammar } from "./grammar";

const KNOWN_RESOURCES = ["service", "agent", "repository", "controller", "middleware"];

function resolveResourceAndName(words: string[]): { resource: string; name: string } {
  const second = words[1];
  const last = words.at(-1);

  // "create <name> <resource>" e.g. "create auth service", "create logger service"
  if (last && KNOWN_RESOURCES.includes(last) && second && second !== last) {
    return { resource: last, name: second };
  }

  // "create <resource> <name>" e.g. "create repository payment"
  if (second && KNOWN_RESOURCES.includes(second)) {
    return { resource: second, name: last ?? "app" };
  }

  return {
    resource: words.includes("agent") ? "agent" : "service",
    name: last ?? "app",
  };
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

  const { resource, name } = resolveResourceAndName(words);

  return {
    action,
    resource,
    name,
  };
}
