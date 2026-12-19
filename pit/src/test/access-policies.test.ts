import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("learner data access policies", () => {
  const sql = readFileSync("drizzle/migrations/0000_create_kare_learning_platform.sql", "utf8");
  it("enables row-level security for every learner table", () => {
    for (const table of ["profiles", "questionnaire_responses", "diagnostic_attempts", "diagnostic_responses", "user_competencies", "learning_paths", "lessons", "lesson_progress", "assessment_results", "credentials", "saved_jobs", "user_feedback"]) {
      expect(sql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`);
    }
  });
  it("does not permit learners to insert their own credential directly", () => {
    expect(sql).not.toContain('ON public.credentials FOR INSERT TO authenticated');
    expect(sql).toContain('ON public.credentials FOR SELECT TO authenticated USING (user_id = (select auth.uid()))');
  });
});
