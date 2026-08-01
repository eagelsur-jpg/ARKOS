import { serviceTemplate } from "../templates/service";
import { agentTemplate } from "../templates/agent";
import { TemplateDefinition } from "../types/template-definition";

export function getServiceTemplate(): TemplateDefinition {
  return serviceTemplate;
}

export function getAgentTemplate(): TemplateDefinition {
  return agentTemplate;
}
