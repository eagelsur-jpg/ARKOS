import { Brain } from "../src";

const brain = new Brain();

console.log(
  brain.think({
    intent: "arkos make service payment"
  })
);
