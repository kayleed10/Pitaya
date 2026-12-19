import { describe, expect, it } from "vitest";
import { expenseSheet, parseWorkValue, workplaceQuestions } from "@/lib/workplace-lessons";
import { questionsForCompetency } from "@/lib/kare-content";
import { gradeWorkplacePractice, isCorrectAnswer } from "@/lib/kare-grading.server";

describe("manager assignment reasoning", () => {
  it.each([["XLS-03-W002", "C", 750], ["XLS-03-W003", "A", 787.5], ["XLS-03-W004", "B", 212.5], ["XLS-05-W002", "B", 750], ["XLS-05-W003", "C", 2]])("requires the calculated work product for %s", (id, option, value) => {
    expect(gradeWorkplacePractice(id, option, value)).toBe(true);
    expect(gradeWorkplacePractice(id, option)).toBe(false);
    expect(gradeWorkplacePractice(id, option, value + 1)).toBe(false);
    expect(gradeWorkplacePractice(id, "D", value)).toBe(false);
  });
  it("accepts decimal commas or points but rejects empty or ambiguous amounts", () => {
    expect(parseWorkValue("787,50")).toBe(787.5);
    expect(parseWorkValue("787.50")).toBe(787.5);
    expect(parseWorkValue("")).toBeUndefined();
    expect(parseWorkValue("1,000.50")).toBeUndefined();
  });
  it("requires all five connected financial stages, not a recognition warmup", () => {
    expect(questionsForCompetency("XLS-03").map((question) => question.id)).toEqual(["XLS-03-W001", "XLS-03-W002", "XLS-03-W003", "XLS-03-W004", "XLS-03-W005"]);
  });
  it("reconciles duplicate imports and all eligibility criteria before adding the reserve", () => {
    const checked = expenseSheet.filter((row, index, all) => all.findIndex((other) => other.id === row.id) === index);
    const eligible = checked.filter((row) => row.department === "Finance" && row.status === "Approved" && row.receipt === "Yes");
    const total = eligible.reduce((sum, row) => sum + row.amount, 0);
    expect(eligible.map((row) => row.id)).toEqual(["INV-101", "INV-104"]);
    expect(total).toBe(750);
    expect(total * 1.05).toBe(787.5);
    expect(1000 - total * 1.05).toBe(212.5);
    expect(expenseSheet.filter((row) => row.department === "Finance" && row.status === "Approved").reduce((sum, row) => sum + row.amount, 0) - total).toBe(600);
  });
  it.each([
    ["XLS-03-W001", "B", "A"], ["XLS-03-W002", "C", "A"], ["XLS-03-W003", "A", "C"],
    ["XLS-03-W004", "B", "C"], ["XLS-03-W005", "C", "A"], ["XLS-05-W001", "A", "B"],
    ["XLS-05-W002", "B", "A"], ["XLS-05-W003", "C", "B"], ["XLS-05-W004", "A", "B"],
  ])("grades %s against the reviewed task rather than a fixed A answer", (id, correct, plausibleWrong) => {
    expect(isCorrectAnswer(id, correct)).toBe(true);
    expect(isCorrectAnswer(id, plausibleWrong)).toBe(false);
    expect(isCorrectAnswer(id, "D")).toBe(false);
  });
  it("offers supportive not-yet answers and bilingual explanations in every task stage", () => {
    for (const question of workplaceQuestions) {
      expect(question.options.some((option) => option.label.en === "I don't know yet")).toBe(true);
      expect(question.explanation.pt.length).toBeGreaterThan(50);
      expect(question.explanation.en.length).toBeGreaterThan(50);
    }
  });
});