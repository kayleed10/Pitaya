import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { diagnosticQuestions, getBlueprint, getCompetency, lessonBlueprints, questionsForCompetency } from "./kare-content";
import { inferPathway } from "./kare-engine";
import type { GeneratedLesson } from "./kare-types";
import { companionInputSchema } from "./companion-help";
import { workplaceQuestions } from "./workplace-lessons";

const pathResultSchema = z.object({ pathwayType: z.string(), title: z.string(), titleEn: z.string(), summary: z.string(), summaryEn: z.string(), lessonIds: z.array(z.string()) });
const lessonResultSchema = z.object({ title: z.string(), titleEn: z.string(), objective: z.string(), objectiveEn: z.string(), relevance: z.string(), relevanceEn: z.string(), explanation: z.string(), explanationEn: z.string(), demonstrationSteps: z.array(z.string()).min(2).max(4), demonstrationStepsEn: z.array(z.string()).min(2).max(4) });
const lessonContentSchema = z.object({ title: z.string(), titleEn: z.string().optional(), objective: z.string(), objectiveEn: z.string().optional(), relevance: z.string(), relevanceEn: z.string().optional(), explanation: z.string(), explanationEn: z.string().optional(), demonstrationSteps: z.array(z.string()), demonstrationStepsEn: z.array(z.string()).optional(), questionIds: z.array(z.string()) });
const answersSchema = z.record(z.string(), z.array(z.string()));
const fallbackPaths: Record<string, string[]> = {
  finance: ["lesson-xls-sum", "lesson-xls-filter", "lesson-job-upload"],
  administrative: ["lesson-eml-forward", "lesson-xls-sum", "lesson-doc-pdf", "lesson-job-upload"],
  retail: ["lesson-wpp-replies", "lesson-eml-forward", "lesson-xls-sum", "lesson-job-upload"],
  service: ["lesson-eml-forward", "lesson-wpp-replies", "lesson-doc-pdf", "lesson-job-upload"],
  general: ["lesson-eml-forward", "lesson-xls-sum", "lesson-doc-pdf", "lesson-job-upload"],
};

export const generateLearningPath = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [questionnaireResult, competencyResult, profileResult] = await Promise.all([
    context.supabase.from("questionnaire_responses").select("answers").eq("user_id", context.userId).maybeSingle(),
    context.supabase.from("user_competencies").select("competency_id,status,evidence_count,correct_count").eq("user_id", context.userId),
    context.supabase.from("profiles").select("preferred_name").eq("user_id", context.userId).single(),
  ]);
  if (profileResult.error) throw profileResult.error;
  const answers = answersSchema.catch({}).parse(questionnaireResult.data?.answers ?? {});
  const pathway = inferPathway(answers);
  const fallback = fallbackPaths[pathway] ?? fallbackPaths["general"] ?? [];
  const allowed = lessonBlueprints.map((item) => item.id);
  let result: z.infer<typeof pathResultSchema> = { pathwayType: pathway, title: pathway === "finance" ? "Sua trilha para retomar as finanças" : "Sua trilha para novas oportunidades", titleEn: pathway === "finance" ? "Your pathway back to finance" : "Your pathway to new opportunities", summary: "Uma sequência curta que aproveita sua experiência e desenvolve as competências digitais mais relevantes para seus objetivos.", summaryEn: "A short sequence that builds on your experience and develops the digital competencies most relevant to your goals.", lessonIds: fallback };
  let aiGenerated = false;
  try {
    const { generateStructured, educatorInstructions } = await import("./ai.server");
    result = await generateStructured({
      instructions: educatorInstructions,
      input: `Create a personalized learning pathway in Brazilian Portuguese and English. Choose only from these approved lesson IDs: ${allowed.join(", ")}. The pathway types are career_specific, general_readiness, or rapid_upskilling. Select 3 to 4 lessons. Do not repeat demonstrated skills unless needed as a prerequisite. Learner questionnaire: ${JSON.stringify(answers)}. Competency evidence: ${JSON.stringify(competencyResult.data ?? [])}. Return pathwayType, lessonIds, Portuguese title and summary, plus faithful English titleEn and summaryEn translations.`,
      schema: { type: "object", properties: { pathwayType: { type: "string", enum: ["career_specific", "general_readiness", "rapid_upskilling"] }, title: { type: "string" }, titleEn: { type: "string" }, summary: { type: "string" }, summaryEn: { type: "string" }, lessonIds: { type: "array", items: { type: "string", enum: allowed }, minItems: 3, maxItems: 4 } }, required: ["pathwayType", "title", "titleEn", "summary", "summaryEn", "lessonIds"], additionalProperties: false },
      validator: pathResultSchema,
    });
    result.lessonIds = result.lessonIds.filter((id) => allowed.includes(id));
    if (result.lessonIds.length < 3) throw new Error("Insufficient approved lessons");
    aiGenerated = true;
  } catch { /* Reviewed fallback remains available when AI cannot complete. */ }
  const { data, error } = await context.supabase.from("learning_paths").insert({ user_id: context.userId, pathway_type: result.pathwayType, title: result.title, title_en: result.titleEn, summary: result.summary, summary_en: result.summaryEn, lesson_ids: result.lessonIds, ai_generated: aiGenerated }).select("*").single();
  if (error) throw error;
  await context.supabase.from("profiles").update({ onboarding_step: "learning", updated_at: new Date().toISOString() }).eq("user_id", context.userId);
  return { id: data.id, pathwayType: data.pathway_type, title: data.title, titleEn: data.title_en ?? result.titleEn, summary: data.summary, summaryEn: data.summary_en ?? result.summaryEn, lessonIds: data.lesson_ids, aiGenerated: data.ai_generated };
});

async function lessonDto(lesson: { id: string; competency_id: string; content: unknown; ai_generated: boolean; curriculum_version: string }, currentStep: number): Promise<GeneratedLesson> {
  const content = lessonContentSchema.parse(lesson.content);
  const blueprint = getBlueprint(lesson.competency_id);
  const competency = getCompetency(lesson.competency_id);
  const categoryEn = competency?.category.en.toLocaleLowerCase("en-US") ?? "digital workplace skills";
  const fallbackStepsEn = ["Observe the control names and read the situation.", "Compare each option with the task objective.", "Choose an answer and read the explanation before continuing."];
  return {
    id: lesson.id,
    competencyId: lesson.competency_id,
    title: { pt: content.title, en: content.titleEn ?? blueprint?.title.en ?? content.title },
    objective: { pt: content.objective, en: content.objectiveEn ?? competency?.objective.en ?? content.objective },
    relevance: { pt: content.relevance, en: content.relevanceEn ?? `This competency supports real ${categoryEn} tasks and helps you communicate your experience in digital workplaces.` },
    explanation: { pt: content.explanation, en: content.explanationEn ?? `In this lesson, you will ${(competency?.objective.en ?? content.objective).charAt(0).toLocaleLowerCase("en-US") + (competency?.objective.en ?? content.objective).slice(1)} Observe the example and practise at your own pace.` },
    demonstrationSteps: content.demonstrationSteps.map((pt, index) => ({ pt, en: content.demonstrationStepsEn?.[index] ?? fallbackStepsEn[index] ?? fallbackStepsEn[0]! })),
    questions: questionsForCompetency(lesson.competency_id), aiGenerated: lesson.ai_generated, curriculumVersion: lesson.curriculum_version, currentStep,
  };
}

export const getOrCreateLesson = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ blueprintId: z.string().max(100) }).parse(data)).handler(async ({ data, context }): Promise<GeneratedLesson> => {
  const blueprint = getBlueprint(data.blueprintId);
  const competency = blueprint ? getCompetency(blueprint.competencyId) : undefined;
  if (!blueprint || !competency) throw new Error("Lição não encontrada no catálogo aprovado");
  const { data: existing } = await context.supabase.from("lessons").select("*").eq("user_id", context.userId).eq("competency_id", competency.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (existing) {
    const { data: progress } = await context.supabase.from("lesson_progress").select("current_step").eq("user_id", context.userId).eq("lesson_id", existing.id).maybeSingle();
    return lessonDto(existing, progress?.current_step ?? 0);
  }
  const { data: questionnaire } = await context.supabase.from("questionnaire_responses").select("answers").eq("user_id", context.userId).maybeSingle();
  const answers = answersSchema.catch({}).parse(questionnaire?.answers ?? {});
  const questions = questionsForCompetency(competency.id);
  if (questions.length < 2) throw new Error("Fontes visuais insuficientes para esta lição");
  let generated: z.infer<typeof lessonResultSchema> = { title: blueprint.title.pt, titleEn: blueprint.title.en, objective: competency.objective.pt, objectiveEn: competency.objective.en, relevance: `Esta competência apoia tarefas reais de ${competency.category.pt.toLocaleLowerCase("pt-BR")} e ajuda você a comunicar sua experiência em ambientes digitais.`, relevanceEn: `This competency supports real ${competency.category.en.toLocaleLowerCase("en-US")} tasks and helps you communicate your experience in digital workplaces.`, explanation: `Nesta lição, você vai ${competency.objective.pt.charAt(0).toLocaleLowerCase("pt-BR") + competency.objective.pt.slice(1)} Observe o exemplo e pratique sem pressa.`, explanationEn: `In this lesson, you will ${competency.objective.en.charAt(0).toLocaleLowerCase("en-US") + competency.objective.en.slice(1)} Observe the example and practise at your own pace.`, demonstrationSteps: ["Observe os nomes dos controles e leia a situação apresentada.", "Compare cada opção com o objetivo da tarefa.", "Escolha uma resposta e leia a explicação antes de continuar."], demonstrationStepsEn: ["Observe the control names and read the situation.", "Compare each option with the task objective.", "Choose an answer and read the explanation before continuing."] };
  let aiGenerated = false;
  try {
    const { generateStructured, educatorInstructions } = await import("./ai.server");
    generated = await generateStructured({
      instructions: educatorInstructions,
      input: `Create the explanatory part of one lesson in Brazilian Portuguese with faithful English translations. Approved competency: ${JSON.stringify(competency)}. Reviewed lesson titles: ${blueprint.title.pt} / ${blueprint.title.en}. Approved objectives: ${competency.objective.pt} / ${competency.objective.en}. Official reference: ${competency.sourceLabel} ${competency.sourceUrl}. Learning preferences: ${JSON.stringify({ time: answers["q10"], style: answers["q11"], goals: answers["q7"] })}. Do not create question answers or controls. Return title, objective, relevance, explanation and 2-4 demonstrationSteps in Portuguese, plus matching titleEn, objectiveEn, relevanceEn, explanationEn and demonstrationStepsEn in English.`,
      schema: { type: "object", properties: { title: { type: "string" }, titleEn: { type: "string" }, objective: { type: "string" }, objectiveEn: { type: "string" }, relevance: { type: "string" }, relevanceEn: { type: "string" }, explanation: { type: "string" }, explanationEn: { type: "string" }, demonstrationSteps: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 4 }, demonstrationStepsEn: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 4 } }, required: ["title", "titleEn", "objective", "objectiveEn", "relevance", "relevanceEn", "explanation", "explanationEn", "demonstrationSteps", "demonstrationStepsEn"], additionalProperties: false },
      validator: lessonResultSchema,
    });
    aiGenerated = true;
  } catch { /* Reviewed content fallback. */ }
  const content = { ...generated, objective: competency.objective.pt, objectiveEn: competency.objective.en, questionIds: questions.map((question) => question.id) };
  const { data: lesson, error } = await context.supabase.from("lessons").insert({ user_id: context.userId, competency_id: competency.id, title: content.title, content, ai_generated: aiGenerated, curriculum_version: competency.curriculumVersion }).select("*").single();
  if (error) throw error;
  await context.supabase.from("lesson_progress").upsert({ user_id: context.userId, lesson_id: lesson.id, status: "in_progress", current_step: 0, updated_at: new Date().toISOString() });
  return lessonDto(lesson, 0);
});

export const gradePractice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ questionId: z.string().max(80), selectedOption: z.string().max(5), workValue: z.number().finite().min(0).optional() }).parse(data)).handler(async ({ data }) => {
  const question = diagnosticQuestions.find((item) => item.id === data.questionId) ?? workplaceQuestions.find((item) => item.id === data.questionId);
  if (!question || !question.options.some((item) => item.id === data.selectedOption)) throw new Error("Resposta inválida");
  const { gradeWorkplacePractice } = await import("./kare-grading.server");
  const correct = gradeWorkplacePractice(data.questionId, data.selectedOption, data.workValue);
  return { correct, correctOption: correct ? data.selectedOption : undefined, explanation: question.explanation };
});

export const saveLessonProgress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ lessonId: z.string().uuid(), currentStep: z.number().int().min(0).max(20), status: z.enum(["in_progress", "completed"]), score: z.number().int().min(0).max(100).optional() }).parse(data)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("lesson_progress").upsert({ user_id: context.userId, lesson_id: data.lessonId, current_step: data.currentStep, status: data.status, ...(data.score === undefined ? {} : { score: data.score }), updated_at: new Date().toISOString() }, { onConflict: "user_id,lesson_id" });
  if (error) throw error;
  return { success: true };
});

export const getAssessment = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ competencyId: z.enum(["EML-03", "XLS-03"]) }).parse(data)).handler(async ({ data }) => {
  const questions = diagnosticQuestions.filter((question) => question.competencyId === data.competencyId).slice(0, 5);
  if (questions.length !== 5) throw new Error("Avaliação ainda não disponível");
  return { competencyId: data.competencyId, questions, passingScore: 80 };
});

export const submitAssessment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ competencyId: z.enum(["EML-03", "XLS-03"]), answers: z.record(z.string(), z.string()) }).parse(data)).handler(async ({ data, context }) => {
  const { gradeAssessment } = await import("./kare-grading.server");
  const { questions, result } = gradeAssessment(data.competencyId, data.answers);
  if (questions.length !== 5 || Object.keys(data.answers).length !== questions.length) throw new Error("Responda todas as perguntas antes de enviar");
  const { error } = await context.supabase.from("assessment_results").insert({ user_id: context.userId, competency_id: data.competencyId, score: result.score, passed: result.passed, answers: data.answers });
  if (error) throw error;
  let credentialId: string | undefined;
  if (result.passed) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin.from("credentials").select("id").eq("user_id", context.userId).eq("competency_id", data.competencyId).limit(1).maybeSingle();
    if (existing) credentialId = existing.id;
    else {
      const identifier = `PITAYA-${data.competencyId}-${crypto.randomUUID()}`;
      const { data: credential, error: credentialError } = await supabaseAdmin.from("credentials").insert({ user_id: context.userId, competency_id: data.competencyId, credential_identifier: identifier, score: result.score }).select("id").single();
      if (credentialError) throw credentialError;
      credentialId = credential.id;
    }
    await context.supabase.from("user_competencies").upsert({ user_id: context.userId, competency_id: data.competencyId, status: "credential_earned", source: "independent_assessment", updated_at: new Date().toISOString() }, { onConflict: "user_id,competency_id" });
  }
  return { ...result, credentialId };
});

export const askCompanion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => companionInputSchema.parse(data)).handler(async ({ data }) => {
  const { generateCompanionGuidance } = await import("./ai.server");
  return generateCompanionGuidance(data, false);
});
