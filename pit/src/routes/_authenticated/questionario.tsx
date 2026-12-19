import { createFileRoute } from "@tanstack/react-router";
import { QuestionnairePage } from "@/components/questionnaire-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
export const Route = createFileRoute("/_authenticated/questionario")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: QuestionnairePage,
  head: () => ({
    meta: [
      { title: "Questionário | Pitaya" },
      { name: "description", content: "Conte seus objetivos para personalizar sua aprendizagem." },
      { property: "og:title", content: "Questionário | Pitaya" },
      {
        property: "og:description",
        content: "Conte seus objetivos para personalizar sua aprendizagem.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
