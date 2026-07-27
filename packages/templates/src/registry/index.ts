export * from "./service";

import { getServiceTemplate } from "./service";

export const TemplateRegistry = {
  service: getServiceTemplate,
};
