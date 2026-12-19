import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { JobListing, LearnerBootstrap } from "./kare-types";

const answersSchema = z.record(z.string(), z.array(z.string()));
const accessibilitySchema = z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]));
const ensureSchema = z.object({ preferredName: z.string().trim().min(2).max(80), ageRange: z.string().max(30).optional(), language: z.string().max(10).default("pt-BR"), privacyAcceptedAt: z.string().datetime() });

export const ensureProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => ensureSchema.parse(data)).handler(async ({ data, context }) => {
  const { data: existing } = await context.supabase.from("profiles").select("user_id").eq("user_id", context.userId).maybeSingle();
  if (!existing) {
    const { error } = await context.supabase.from("profiles").insert({ user_id: context.userId, preferred_name: data.preferredName, age_range: data.ageRange ?? null, language: data.language, privacy_accepted_at: data.privacyAcceptedAt });
    if (error) throw error;
  }
  return { success: true };
});

export const getBootstrap = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<LearnerBootstrap> => {
  const [profileResult, questionnaireResult, competenciesResult, pathResult, progressResult, credentialsResult, savedResult] = await Promise.all([
    context.supabase.from("profiles").select("*").eq("user_id", context.userId).maybeSingle(),
    context.supabase.from("questionnaire_responses").select("answers").eq("user_id", context.userId).maybeSingle(),
    context.supabase.from("user_competencies").select("competency_id,status,evidence_count,correct_count").eq("user_id", context.userId),
    context.supabase.from("learning_paths").select("*").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    context.supabase.from("lesson_progress").select("lesson_id,status,current_step,score,lessons(competency_id)").eq("user_id", context.userId),
    context.supabase.from("credentials").select("id,competency_id,credential_identifier,score,issued_at,verification_status").eq("user_id", context.userId).order("issued_at", { ascending: false }),
    context.supabase.from("saved_jobs").select("job_data").eq("user_id", context.userId).order("created_at", { ascending: false }),
  ]);
  const failure = [profileResult, questionnaireResult, competenciesResult, pathResult, progressResult, credentialsResult, savedResult].find((result) => result.error);
  if (failure?.error) throw failure.error;
  const profile = profileResult.data;
  const path = pathResult.data;
  return {
    profile: profile ? { userId: profile.user_id, preferredName: profile.preferred_name, ageRange: profile.age_range, language: profile.language, accessibility: accessibilitySchema.catch({}).parse(profile.accessibility), lowBandwidth: profile.low_bandwidth, onboardingStep: profile.onboarding_step } : null,
    questionnaire: answersSchema.catch({}).parse(questionnaireResult.data?.answers ?? {}),
    competencies: (competenciesResult.data ?? []).map((item) => ({ competencyId: item.competency_id, status: item.status, evidenceCount: item.evidence_count, correctCount: item.correct_count })),
    learningPath: path ? { id: path.id, pathwayType: path.pathway_type, title: path.title, titleEn: path.title_en ?? (path.pathway_type === "finance" ? "Your pathway back to finance" : "Your pathway to new opportunities"), summary: path.summary, summaryEn: path.summary_en ?? "A short sequence that builds on your experience and develops the digital competencies most relevant to your goals.", lessonIds: path.lesson_ids, aiGenerated: path.ai_generated } : null,
    progress: (progressResult.data ?? []).map((item) => ({ lessonId: item.lesson_id, competencyId: item.lessons?.competency_id ?? "", status: item.status, currentStep: item.current_step, score: item.score })),
    credentials: (credentialsResult.data ?? []).map((item) => ({ id: item.id, competencyId: item.competency_id, credentialIdentifier: item.credential_identifier, score: item.score, issuedAt: item.issued_at, verificationStatus: item.verification_status })),
    savedJobs: (savedResult.data ?? []).map((item) => item.job_data as unknown as JobListing),
  };
});

export const saveQuestionnaire = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ answers: answersSchema, completed: z.boolean() }).parse(data)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("questionnaire_responses").upsert({ user_id: context.userId, answers: data.answers, completed_at: data.completed ? new Date().toISOString() : null, updated_at: new Date().toISOString() });
  if (error) throw error;
  const { error: profileError } = await context.supabase.from("profiles").update({ onboarding_step: data.completed ? "diagnostic" : "questionnaire", updated_at: new Date().toISOString() }).eq("user_id", context.userId);
  if (profileError) throw profileError;
  return { success: true };
});

export const updateAccessibility = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ preferredName: z.string().trim().min(2).max(80).optional(), ageRange: z.string().max(30).nullable().optional(), language: z.string().max(10).optional(), accessibility: accessibilitySchema, lowBandwidth: z.boolean() }).parse(data)).handler(async ({ data, context }) => {
  const update = {
    ...(data.preferredName === undefined ? {} : { preferred_name: data.preferredName }),
    ...(data.ageRange === undefined ? {} : { age_range: data.ageRange }),
    ...(data.language === undefined ? {} : { language: data.language }),
    accessibility: data.accessibility,
    low_bandwidth: data.lowBandwidth,
    updated_at: new Date().toISOString(),
  };
  const { error } = await context.supabase.from("profiles").update(update).eq("user_id", context.userId);
  if (error) throw error;
  return { success: true };
});

export const submitFeedback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ pageContext: z.string().max(120), message: z.string().trim().min(3).max(1500) }).parse(data)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("user_feedback").insert({ user_id: context.userId, page_context: data.pageContext, message: data.message });
  if (error) throw error;
  return { success: true };
});

export const deleteOwnAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
  if (error) throw error;
  return { success: true };
});
