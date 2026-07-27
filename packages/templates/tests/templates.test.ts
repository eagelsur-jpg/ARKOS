import {
  TemplateRegistry,
  renderTemplate,
} from "../src";

const template = TemplateRegistry.service();

const rendered = renderTemplate(template, {
  name: "payment",
});

if (
  !rendered.files[0].content.includes("PaymentService")
) {
  throw new Error("Template rendering failed.");
}

console.log("✅ Template rendering OK");
