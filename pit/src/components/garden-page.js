import htmlTemplates from "@/templates/components/garden-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useSuspenseQuery } from "@tanstack/react-query";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { gardenAreas, gardenAreaProgress } from "@/lib/garden-areas";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
import { PlantIllustration } from "./plant-illustration";
const renderHtml = createHtmlViews(htmlTemplates);
export function GardenPage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language } = useKare();
  const completed = data.progress.filter((item) => item.status === "completed").length;
  const completedIds = data.progress
    .filter((item) => item.status === "completed")
    .map((item) => item.competencyId);
  return renderHtml("GardenPage", {
    PageHeader: PageHeader,
    t: t,
    completed: completed,
    length: data.credentials.length,
    items: gardenAreas.map((area) => {
      const { stage, credential, growing } = gardenAreaProgress(
        area,
        data.competencies,
        data.credentials,
        completedIds,
      );
      return renderHtml("GardenPage-2", {
        key: area.id,
        PlantIllustration: PlantIllustration,
        stage: stage,
        label: area.name[language],
        content: area.name[language],
        conditional: credential
          ? t("Fruto: credencial", "Fruit: credential")
          : growing
            ? t("Crescendo com prática", "Growing with practice")
            : t("Nova semente", "New seed"),
      });
    }),
  });
}
