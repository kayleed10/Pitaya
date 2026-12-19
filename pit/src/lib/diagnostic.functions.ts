import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { diagnosticQuestions, getQuestion } from "./kare-content";
import { adaptDiagnosticQueue, buildDiagnosticQueue, inferPathway, knowledgeState } from "./kare-engine";
import type { DiagnosticState } from "./kare-types";

const answersSchema = z.record(z.string(), z.array(z.string()));
type AttemptRow = { id: string; pathway: string; question_ids: string[]; current_index: number; status: string; strengths: string[]; focus: string[] };
function toState(attempt: AttemptRow): DiagnosticState {
  const questionId = attempt.question_ids[attempt.current_index];
  return { attemptId: attempt.id, pathway: attempt.pathway, status: attempt.status, currentIndex: attempt.current_index, total: attempt.question_ids.length, question: attempt.status === "completed" ? null : getQuestion(questionId ?? "") ?? null, strengths: attempt.strengths, focus: attempt.focus };
}

export const getOrStartDiagnostic = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<DiagnosticState> => {
  const { data: latest, error: latestError } = await context.supabase.from("diagnostic_attempts").select("*").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (latestError) throw latestError;
  if (latest) return toState(latest);
  const { data: questionnaire } = await context.supabase.from("questionnaire_responses").select("answers").eq("user_id", context.userId).maybeSingle();
  const answers = answersSchema.catch({}).parse(questionnaire?.answers ?? {});
  const pathway = inferPathway(answers);
  const familiar = (answers["q6"] ?? []).some((item) => !["none", "unsure"].includes(item)) || (answers["familiarity"] ?? []).some((item) => item.endsWith(":confident"));
  const { data: attempt, error } = await context.supabase.from("diagnostic_attempts").insert({ user_id: context.userId, pathway, question_ids: buildDiagnosticQueue(pathway, familiar) }).select("*").single();
  if (error) throw error;
  return toState(attempt);
});

export const submitDiagnosticResponse = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ attemptId: z.string().uuid(), questionId: z.string().max(80), selectedOption: z.string().max(5) }).parse(data)).handler(async ({ data, context }): Promise<DiagnosticState> => {
  const { data: attempt, error } = await context.supabase.from("diagnostic_attempts").select("*").eq("id", data.attemptId).eq("user_id", context.userId).single();
  if (error) throw error;
  const currentId = attempt.question_ids[attempt.current_index];
  if (attempt.status !== "in_progress" || currentId !== data.questionId) throw new Error("Esta pergunta não está ativa. Atualize a página para continuar.");
  const question = getQuestion(data.questionId);
  if (!question || !question.options.some((item) => item.id === data.selectedOption)) throw new Error("Resposta inválida");
  const { isCorrectAnswer } = await import("./kare-grading.server");
  const correct = isCorrectAnswer(data.questionId, data.selectedOption);
  const state = question.options.find((item) => item.id === data.selectedOption)?.label.pt === "Ainda não sei" ? "learning_opportunity" : correct ? "correct" : "practice";
  const { error: responseError } = await context.supabase.from("diagnostic_responses").insert({ attempt_id: attempt.id, user_id: context.userId, question_id: question.id, competency_id: question.competencyId, selected_option: data.selectedOption, is_correct: correct, knowledge_state: state });
  if (responseError) throw responseError;
  const { data: existing } = await context.supabase.from("user_competencies").select("*").eq("user_id", context.userId).eq("competency_id", question.competencyId).maybeSingle();
  const evidence = (existing?.evidence_count ?? 0) + 1;
  const correctCount = (existing?.correct_count ?? 0) + (correct ? 1 : 0);
  const { error: competencyError } = await context.supabase.from("user_competencies").upsert({ user_id: context.userId, competency_id: question.competencyId, status: knowledgeState(evidence, correctCount), evidence_count: evidence, correct_count: correctCount, source: "diagnostic", updated_at: new Date().toISOString() }, { onConflict: "user_id,competency_id" });
  if (competencyError) throw competencyError;
  const nextIndex = attempt.current_index + 1;
  const completed = nextIndex >= attempt.question_ids.length;
  const queue = adaptDiagnosticQueue(attempt.question_ids, attempt.current_index, correct, diagnosticQuestions);
  const { data: allCompetencies } = await context.supabase.from("user_competencies").select("competency_id,correct_count").eq("user_id", context.userId);
  const strengths = completed ? (allCompetencies ?? []).filter((item) => item.correct_count > 0).map((item) => item.competency_id) : attempt.strengths;
  const focus = completed ? (allCompetencies ?? []).filter((item) => item.correct_count === 0).map((item) => item.competency_id) : attempt.focus;
  const { data: updated, error: updateError } = await context.supabase.from("diagnostic_attempts").update({ question_ids: queue, current_index: nextIndex, status: completed ? "completed" : "in_progress", strengths, focus, completed_at: completed ? new Date().toISOString() : null }).eq("id", attempt.id).select("*").single();
  if (updateError) throw updateError;
  return toState(updated);
});
