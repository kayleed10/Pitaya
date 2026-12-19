import { describe, expect, it } from "vitest";
import { demoProfiles, diagnosticQuestions, questionsForCompetency } from "@/lib/kare-content";

describe("visual question validation", () => {
  it("uses unique question IDs and known competency IDs", () => {
    expect(new Set(diagnosticQuestions.map((question) => question.id)).size).toBe(diagnosticQuestions.length);
    for (const question of diagnosticQuestions) expect(question.competencyId).toMatch(/^[A-Z]{3}-\d{2}$/);
  });
  it("offers an explicit not-yet answer on every diagnostic question", () => {
    for (const question of diagnosticQuestions) expect(question.options.some((option) => option.label.pt === "Ainda não sei")).toBe(true);
  });
  it("keeps every visual hotspot inside percentage boundaries", () => {
    for (const question of diagnosticQuestions.filter((item) => item.visual)) {
      expect(question.visual?.alt.pt.length).toBeGreaterThan(20);
      for (const option of question.options.filter((item) => item.hotspot)) {
        expect(option.hotspot?.x).toBeGreaterThanOrEqual(0);
        expect(option.hotspot?.x).toBeLessThanOrEqual(100);
        expect(option.hotspot?.y).toBeGreaterThanOrEqual(0);
        expect(option.hotspot?.y).toBeLessThanOrEqual(100);
      }
    }
  });
});

describe("demo profile availability", () => {
  it("offers only Marlene", () => {
    expect(demoProfiles.map((profile) => profile.name)).toEqual(["Marlene"]);
    expect(demoProfiles.map((profile) => profile.id)).toEqual(["finance"]);
  });
});

describe("progressive lesson practice", () => {
  it("includes recognition followed by two layered decisions for email lessons", () => {
    expect(questionsForCompetency("EML-03").map((question) => question.id)).toEqual(["EML-03-Q001", "EML-03-Q003", "EML-03-Q004"]);
  });
  it("requires the complete connected spreadsheet assignment rather than recognition", () => {
    expect(questionsForCompetency("XLS-03").map((question) => question.id)).toEqual(["XLS-03-W001", "XLS-03-W002", "XLS-03-W003", "XLS-03-W004", "XLS-03-W005"]);
    expect(questionsForCompetency("XLS-05").map((question) => question.id)).toEqual(["XLS-05-W001", "XLS-05-W002", "XLS-05-W003", "XLS-05-W004"]);
  });
  it("retains every available question for shorter lessons", () => {
    expect(questionsForCompetency("JOB-04").map((question) => question.id)).toEqual(["JOB-04-Q001", "JOB-04-Q002"]);
    expect(questionsForCompetency("missing")).toEqual([]);
  });
});
