import type { LocalText } from "./kare-types";

interface GardenArea {
  id: string;
  name: LocalText;
  competencyIds: readonly string[];
}

export const gardenAreas: readonly GardenArea[] = [
  { id: "microsoft", name: { pt: "Ferramentas Microsoft", en: "Microsoft Tools" }, competencyIds: ["EML-03", "EML-04", "XLS-03", "XLS-05", "DOC-05"] },
  { id: "data", name: { pt: "Análise de Dados", en: "Data Analysis" }, competencyIds: ["XLS-03", "XLS-05", "POS-03", "CRM-01", "ERP-01", "INV-02"] },
  { id: "digital", name: { pt: "Alfabetização Digital", en: "Digital Literacy" }, competencyIds: ["DIG-02", "DIG-03", "SEC-01", "SEC-05", "CLD-04", "JOB-04", "WPP-03", "VDO-02"] },
  { id: "ai", name: { pt: "Ferramentas de IA", en: "AI Tools" }, competencyIds: [] },
];

// Category plants summarize existing evidence, without awarding new competencies.
export function gardenAreaProgress(
  area: GardenArea,
  evidence: readonly { competencyId: string; status: string }[],
  credentials: readonly { competencyId: string }[],
  completedCompetencyIds: readonly string[],
) {
  const belongs = (id: string) => area.competencyIds.includes(id);
  const credential = credentials.some((item) => belongs(item.competencyId));
  const demonstrated = evidence.some((item) => belongs(item.competencyId) && item.status === "demonstrated");
  const growing = evidence.some((item) => belongs(item.competencyId)) || completedCompetencyIds.some(belongs);
  const completed = completedCompetencyIds.some(belongs);
  const stage = credential ? 4 : demonstrated || completed ? 3 : growing ? 2 : 1;
  return { stage, credential, growing };
}