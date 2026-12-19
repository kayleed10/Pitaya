import { createServerFn } from "@tanstack/react-start";
import { companionInputSchema } from "./companion-help";

// Public demo UI only: no learner data, tools, or caller-selected model/prompt.
export const askDemoCompanion = createServerFn({ method: "POST" })
  .inputValidator((data) => companionInputSchema.parse(data))
  .handler(async ({ data }) => {
    const { generateCompanionGuidance } = await import("./ai.server");
    return generateCompanionGuidance(data, true);
  });