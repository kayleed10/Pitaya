import htmlTemplates from "@/templates/routes/_authenticated/avaliacao.$competencyId.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { AssessmentPage } from "@/components/assessment-page";
import { assessmentQueryOptions } from "@/lib/kare.queries";

const renderHtml = createHtmlViews(htmlTemplates);

function validCompetency(value: string): value is "EML-03" | "XLS-03" {
  return value === "EML-03" || value === "XLS-03";
}
export const Route = createFileRoute("/_authenticated/avaliacao/$competencyId")({
  loader: ({ context, params }) => {
    if (!validCompetency(params.competencyId)) throw notFound();
    return context.queryClient.ensureQueryData(assessmentQueryOptions(params.competencyId));
  },
  component: AssessmentRoute,
  head: () => ({
    meta: [
      { title: "Avaliação independente | Pitaya" },
      { name: "description", content: "Demonstre conhecimento em uma avaliação independente." },
      { property: "og:title", content: "Avaliação independente | Pitaya" },
      {
        property: "og:description",
        content: "Demonstre conhecimento em uma avaliação independente.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function AssessmentRoute() {
  const { competencyId } = Route.useParams();
  if (!validCompetency(competencyId)) throw notFound();
  return renderHtml("AssessmentRoute", {
    AssessmentPage: AssessmentPage,
    competencyId: competencyId,
  });
}
