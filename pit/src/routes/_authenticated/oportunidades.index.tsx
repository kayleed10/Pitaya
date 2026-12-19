import htmlTemplates from "@/templates/routes/_authenticated/oportunidades.index.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { JobsPage } from "@/components/jobs-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";

const renderHtml = createHtmlViews(htmlTemplates);

const searchSchema = z.object({
  q: z.string().default("").catch(""),
  mode: z.string().default("").catch(""),
});
export const Route = createFileRoute("/_authenticated/oportunidades/")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: JobsRoute,
  head: () => ({
    meta: [
      { title: "Oportunidades | Pitaya" },
      {
        name: "description",
        content: "Compare competências com exemplos de vagas e encontre buscas externas.",
      },
      { property: "og:title", content: "Oportunidades | Pitaya" },
      {
        property: "og:description",
        content: "Compare competências com exemplos de vagas e encontre buscas externas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function JobsRoute() {
  const { q, mode } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  return renderHtml("JobsRoute", {
    JobsPage: JobsPage,
    query: q,
    mode: mode,
    onSearch: (query: string, workMode: string) =>
      navigate({ to: ".", search: (previous) => ({ ...previous, q: query, mode: workMode }) }),
  });
}
