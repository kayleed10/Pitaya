import htmlTemplates from "@/templates/routes/_authenticated/conclusao.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { CompletionPage } from "@/components/completion-page";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/_authenticated/conclusao")({
  validateSearch: z.object({ lesson: z.string().optional() }),
  component: CompletionRoute,
  head: () => ({
    meta: [
      { title: "Lição concluída | Pitaya" },
      { name: "description", content: "Celebre mais uma etapa da sua aprendizagem." },
      { property: "og:title", content: "Lição concluída | Pitaya" },
      { property: "og:description", content: "Celebre mais uma etapa da sua aprendizagem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function CompletionRoute() {
  const { lesson } = Route.useSearch();
  return renderHtml("CompletionRoute", { CompletionPage: CompletionPage, lessonId: lesson });
}
