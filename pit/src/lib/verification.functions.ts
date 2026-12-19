import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getCompetency } from "./kare-content";

export const verifyCredential = createServerFn({ method: "GET" }).inputValidator((data) => z.object({ identifier: z.string().trim().min(12).max(160) }).parse(data)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: credential, error } = await supabaseAdmin.from("credentials").select("competency_id,credential_identifier,score,assessment_type,curriculum_version,verification_status,issued_at").eq("credential_identifier", data.identifier).maybeSingle();
  if (error) throw error;
  if (!credential) return null;
  const competency = getCompetency(credential.competency_id);
  return { credentialIdentifier: credential.credential_identifier, competencyId: credential.competency_id, competencyName: competency?.name ?? { pt: credential.competency_id, en: credential.competency_id }, score: credential.score, assessmentType: credential.assessment_type, curriculumVersion: credential.curriculum_version, verificationStatus: credential.verification_status, issuedAt: credential.issued_at, issuer: "Pitaya" };
});
