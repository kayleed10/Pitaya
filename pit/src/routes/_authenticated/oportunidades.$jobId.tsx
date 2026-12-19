import htmlTemplates from "@/templates/routes/_authenticated/oportunidades.$jobId.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute } from "@tanstack/react-router";
import { JobDetailsPage } from "@/components/job-details-page";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/_authenticated/oportunidades/$jobId")({
  component: JobRoute,
  head: () => ({
    meta: [
      { title: "Detalhes da oportunidade | Pitaya" },
      { name: "description", content: "Compare um exemplo de vaga com suas competências." },
      { property: "og:title", content: "Detalhes da oportunidade | Pitaya" },
      { property: "og:description", content: "Compare um exemplo de vaga com suas competências." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function JobRoute() {
  const { jobId } = Route.useParams();
  return renderHtml("JobRoute", { JobDetailsPage: JobDetailsPage, jobId: jobId });
}
