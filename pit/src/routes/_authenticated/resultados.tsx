import { createFileRoute } from "@tanstack/react-router";
import { ResultsPage } from "@/components/results-page";
import { diagnosticQueryOptions } from "@/lib/kare.queries";
export const Route = createFileRoute("/_authenticated/resultados")({
  loader: ({ context }) => context.queryClient.ensureQueryData(diagnosticQueryOptions()),
  component: ResultsPage,
  head: () => ({
    meta: [
      { title: "Suas raízes | Pitaya" },
      { name: "description", content: "Veja seus pontos fortes e oportunidades de aprendizagem." },
      { property: "og:title", content: "Suas raízes | Pitaya" },
      {
        property: "og:description",
        content: "Veja seus pontos fortes e oportunidades de aprendizagem.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
