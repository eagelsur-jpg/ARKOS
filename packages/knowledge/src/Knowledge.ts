import {
  capabilities,
  rules,
  templates,
} from "./registry";

export class Knowledge {
  getCapabilities() {
    return capabilities;
  }

  getRules() {
    return rules;
  }

  getTemplates() {
    return templates;
  }
}
