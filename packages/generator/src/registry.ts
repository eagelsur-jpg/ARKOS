import { ActionType } from "@arkos/brain";
import { createDirectory } from "./actions/create-directory";
import { generateFile } from "./actions/generate-file";

export const ActionRegistry = new Map([
  [ActionType.CREATE_DIRECTORY, createDirectory],
  [ActionType.GENERATE_FILE, generateFile],
]);
