import { createFileRoute } from "@tanstack/react-router";
import { SavedJobsPage } from "@/components/saved-jobs-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
export const Route = createFileRoute("/_authenticated/vagas-salvas")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: SavedJobsPage,
  head: () => ({
    meta: [
      { title: "Vagas salvas | Pitaya" },
      { name: "description", content: "Retome seus exemplos de vagas salvos." },
      { property: "og:title", content: "Vagas salvas | Pitaya" },
      { property: "og:description", content: "Retome seus exemplos de vagas salvos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
