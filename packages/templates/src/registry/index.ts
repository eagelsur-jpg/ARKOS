export * from "./service";

import {
  getServiceTemplate,
  getAgentTemplate,
} from "./service";

export const TemplateRegistry = {
  service: getServiceTemplate,
  agent: getAgentTemplate,
};
