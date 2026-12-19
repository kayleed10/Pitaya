import htmlTemplates from "@/templates/components/results-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock3, Leaf, Sprout } from "lucide-react";
import { diagnosticQueryOptions } from "@/lib/kare.queries";
import { getCompetency } from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
import { PlantIllustration } from "./plant-illustration";
import { LifecycleProgress } from "./lifecycle-progress";
const renderHtml = createHtmlViews(htmlTemplates);
export function ResultsPage() {
  const { data } = useSuspenseQuery(diagnosticQueryOptions());
  const { t, language } = useKare();
  const names = (ids) =>
    ids.map((id) => getCompetency(id)?.name[language]).filter((name) => name !== undefined);
  return renderHtml("ResultsPage", {
    LifecycleProgress: LifecycleProgress,
    current: 1,
    PageHeader: PageHeader,
    t: t,
    PlantIllustration: PlantIllustration,
    stage: 2,
    Leaf: Leaf,
    conditional: names(data.strengths).length
      ? renderHtml("ResultsPage-2", {
          items: names(data.strengths).map((name) =>
            renderHtml("ResultsPage-3", { key: name, name: name }),
          ),
        })
      : renderHtml("ResultsPage-4", { t: t }),
    Sprout: Sprout,
    conditional2: names(data.focus).length
      ? renderHtml("ResultsPage-5", {
          items: names(data.focus).map((name) =>
            renderHtml("ResultsPage-6", { key: name, name: name }),
          ),
        })
      : renderHtml("ResultsPage-7", { t: t }),
    conditional3:
      data.pathway === "finance"
        ? t(
            "Uma trilha focada em fórmulas, filtros e candidaturas digitais para retomada da área financeira.",
            "A pathway focused on formulas, filters and digital applications for returning to finance.",
          )
        : data.pathway === "retail"
          ? t(
              "Uma trilha de comunicação profissional, documentos e planilhas para ampliar oportunidades no atendimento e comércio.",
              "A pathway in professional communication, documents and spreadsheets for retail and service opportunities.",
            )
          : t(
              "Uma trilha de competências digitais transferíveis para o trabalho, sem repetir o que você já demonstrou.",
              "A pathway in transferable digital workplace skills without repeating what you already demonstrated.",
            ),
    Clock3: Clock3,
    Link: Link,
    ArrowRight: ArrowRight,
  });
}
