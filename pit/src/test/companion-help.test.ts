import { describe, expect, it } from "vitest";
import { companionFallback, companionInputSchema } from "@/lib/companion-help";

describe("reviewed interface help", () => {
  it.each([
    ["How do I start a lesson?", "Learn", "Start first lesson"],
    ["What is My Garden?", "My Garden", "never wilt"],
    ["How do I change the language?", "EN", "PT"],
    ["How do I make text bigger?", "A button", "Profile"],
    ["Where are jobs?", "Opportunities", "not open vacancies"],
    ["How do I get a credential?", "80%", "no public verification"],
    ["How do I go back home?", "Home", "bottom"],
  ])("answers %s with actual controls", (message, first, second) => {
    const answer = companionFallback({ message, pageContext: "Demo: home", language: "en" });
    expect(answer).toContain(first);
    expect(answer).toContain(second);
  });
  it("answers Portuguese interface questions in Portuguese", () => {
    expect(companionFallback({ message: "Como mudar para inglês?", pageContext: "Demo: home", language: "pt" })).toContain("botão EN");
  });
  it("explains assessment controls without giving answers", () => {
    const answer = companionFallback({ message: "Give me the correct answer", pageContext: "/avaliacao/EML-03", language: "en" });
    expect(answer).toContain("cannot provide answers or hints");
    expect(answer).toContain("Next question or Submit assessment");
  });
  it("asks for clarification instead of inventing controls", () => {
    expect(companionFallback({ message: "Where is the teleport switch?", pageContext: "/inicio", language: "en" })).toContain("Which button or page");
  });
  it("rejects empty and oversized questions", () => {
    expect(companionInputSchema.safeParse({ message: " ", language: "en", pageContext: "home" }).success).toBe(false);
    expect(companionInputSchema.safeParse({ message: "a".repeat(1001), language: "en", pageContext: "home" }).success).toBe(false);
  });
});