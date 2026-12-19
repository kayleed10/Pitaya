import { createFileRoute } from "@tanstack/react-router";
import { DiagnosticPage } from "@/components/diagnostic-page";
import { diagnosticQueryOptions } from "@/lib/kare.queries";
export const Route = createFileRoute("/_authenticated/diagnostico")({
  loader: ({ context }) => context.queryClient.ensureQueryData(diagnosticQueryOptions()),
  component: DiagnosticPage,
  head: () => ({
    meta: [
      { title: "Diagnóstico | Pitaya" },
      {
        name: "description",
        content: "Descubra conhecimentos digitais com perguntas visuais e situações de trabalho.",
      },
      { property: "og:title", content: "Diagnóstico | Pitaya" },
      {
        property: "og:description",
        content: "Descubra conhecimentos digitais com perguntas visuais e situações de trabalho.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
