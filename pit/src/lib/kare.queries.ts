import { queryOptions } from "@tanstack/react-query";
import { getBootstrap } from "./profile.functions";
import { getOrCreateLesson, getAssessment } from "./learning.functions";
import { getOrStartDiagnostic } from "./diagnostic.functions";
import { verifyCredential } from "./verification.functions";

export const bootstrapQueryOptions = () => queryOptions({ queryKey: ["kare-bootstrap"], queryFn: () => getBootstrap(), staleTime: 20_000 });
export const lessonQueryOptions = (blueprintId: string) => queryOptions({ queryKey: ["kare-lesson", blueprintId], queryFn: () => getOrCreateLesson({ data: { blueprintId } }), staleTime: 60_000 });
export const diagnosticQueryOptions = () => queryOptions({ queryKey: ["kare-diagnostic"], queryFn: () => getOrStartDiagnostic(), staleTime: 0 });
export const assessmentQueryOptions = (competencyId: "EML-03" | "XLS-03") => queryOptions({ queryKey: ["kare-assessment", competencyId], queryFn: () => getAssessment({ data: { competencyId } }), staleTime: 60_000 });
export const verificationQueryOptions = (identifier: string) => queryOptions({ queryKey: ["kare-verification", identifier], queryFn: () => verifyCredential({ data: { identifier } }), staleTime: 60_000 });
