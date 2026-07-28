import { ActionType } from "@arkos/brain";

import {
  createDirectory,
  CreateDirectoryPayload,
} from "./actions/create-directory";

import {
  generateFile,
  GenerateFilePayload,
} from "./actions/generate-file";

export type ActionHandler =
  | ((payload: CreateDirectoryPayload) => void)
  | ((payload: GenerateFilePayload) => void);

export const ActionRegistry = new Map<ActionType, ActionHandler>([
  [ActionType.CREATE_DIRECTORY, createDirectory],
  [ActionType.GENERATE_FILE, generateFile],
]);
