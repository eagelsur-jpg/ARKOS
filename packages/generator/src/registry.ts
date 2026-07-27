import { ActionType } from "@arkos/brain";
import { createDirectory } from "./actions/create-directory";

export const ActionRegistry = new Map([
  [ActionType.CREATE_DIRECTORY, createDirectory],
]);
