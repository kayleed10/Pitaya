import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { demoJobs } from "./kare-content";
import type { Json } from "@/integrations/supabase/types";

const jobSchema = z.object({ id: z.string(), title: z.string(), company: z.string(), location: z.string(), workMode: z.string().nullable(), employmentType: z.string().nullable(), salaryRange: z.string().nullable(), description: z.string(), requiredSkills: z.array(z.string()), preferredSkills: z.array(z.string()), matchedCompetencies: z.array(z.string()), developmentSkills: z.array(z.string()), source: z.string(), originalUrl: z.string().url(), applicationUrl: z.string().url(), retrievedAt: z.string(), postedAt: z.string().nullable(), expiresAt: z.string().nullable(), isDemo: z.boolean() });

export const saveJob = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ job: jobSchema }).parse(data)).handler(async ({ data, context }) => {
  const knownJob = demoJobs.find((job) => job.id === data.job.id);
  if (!knownJob) throw new Error("Vaga não disponível nesta demonstração");
  const { error } = await context.supabase.from("saved_jobs").upsert({ user_id: context.userId, job_id: knownJob.id, job_data: knownJob as unknown as NonNullable<Json> }, { onConflict: "user_id,job_id" });
  if (error) throw error;
  return { success: true };
});

export const removeSavedJob = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ jobId: z.string().max(100) }).parse(data)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("saved_jobs").delete().eq("user_id", context.userId).eq("job_id", data.jobId);
  if (error) throw error;
  return { success: true };
});
