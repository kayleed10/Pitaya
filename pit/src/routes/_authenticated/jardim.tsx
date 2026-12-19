import { createFileRoute } from "@tanstack/react-router";
import { GardenPage } from "@/components/garden-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";

export const Route = createFileRoute("/_authenticated/jardim")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: GardenPage,
  head: () => ({
    meta: [
      { title: "Meu Jardim | Pitaya" },
      { name: "description", content: "Veja suas competências digitais florescerem." },
      { property: "og:title", content: "Meu Jardim | Pitaya" },
      { property: "og:description", content: "Veja suas competências digitais florescerem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
