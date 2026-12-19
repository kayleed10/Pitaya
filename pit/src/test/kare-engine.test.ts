import { describe, expect, it } from "vitest";
import { diagnosticQuestions } from "@/lib/kare-content";
import { adaptDiagnosticQueue, buildDiagnosticQueue, gradeAnswers, inferPathway, knowledgeState } from "@/lib/kare-engine";
import { gradeAssessment } from "@/lib/kare-grading.server";

 describe("adaptive diagnostic", () => {
  it("selects a financial pathway from professional goals", () => {
    expect(inferPathway({ q5: ["finance-assistant"] })).toBe("finance");
    expect(buildDiagnosticQueue("finance")).toContain("XLS-03-Q001");
  });
  it("creates a meaningfully different retail pathway", () => {
    expect(inferPathway({ q4: ["retail"], q5: ["customer-service"] })).toBe("retail");
    expect(buildDiagnosticQueue("retail")).toContain("WPP-03-Q001");
    expect(buildDiagnosticQueue("retail")).not.toEqual(buildDiagnosticQueue("finance"));
  });
  it("brings a harder related question forward after a correct answer", () => {
    const queue = ["EML-03-Q001", "DIG-02-Q001", "EML-03-Q002"];
    expect(adaptDiagnosticQueue(queue, 0, true, diagnosticQuestions)[1]).toBe("EML-03-Q002");
  });
  it("keeps already answered questions in place", () => {
    const queue = ["DIG-02-Q001", "EML-03-Q001", "XLS-03-Q001"];
    expect(adaptDiagnosticQueue(queue, 0, false, diagnosticQuestions)[0]).toBe("DIG-02-Q001");
  });
  it("requires two consistent correct answers before demonstrated knowledge", () => {
    expect(knowledgeState(1, 1)).toBe("developing");
    expect(knowledgeState(2, 2)).toBe("demonstrated");
  });
});

describe("assessment grading and credential eligibility", () => {
  const answers = (correct: number) => Object.fromEntries(["EML-03-Q001", "EML-03-Q002", "EML-03-Q003", "EML-03-Q004", "EML-03-Q005"].map((id, index) => [id, index < correct ? (id === "EML-03-Q001" ? "B" : "A") : "C"]));
  it("passes at exactly 80 percent", () => {
    const { result } = gradeAssessment("EML-03", answers(4));
    expect(result.score).toBe(80);
    expect(result.passed).toBe(true);
  });
  it("does not pass below 80 percent", () => {
    const { result } = gradeAssessment("EML-03", answers(3));
    expect(result.score).toBe(60);
    expect(result.passed).toBe(false);
  });
  it("requires critical safety answers even with a high score", () => {
    const result = gradeAnswers([{ id: "safe", criticalSafety: true }, { id: "other" }], { safe: "wrong", other: "A" }, { safe: "A", other: "A" });
    expect(result.passed).toBe(false);
    expect(result.criticalPassed).toBe(false);
  });
});
