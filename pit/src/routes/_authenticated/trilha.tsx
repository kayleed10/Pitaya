import { createFileRoute } from "@tanstack/react-router";
import { PathwayPage } from "@/components/pathway-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";

export const Route = createFileRoute("/_authenticated/trilha")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: PathwayPage,
  head: () => ({
    meta: [
      { title: "Minha trilha | Pitaya" },
      { name: "description", content: "Uma trilha de aprendizagem baseada na sua experiência." },
      { property: "og:title", content: "Minha trilha | Pitaya" },
      {
        property: "og:description",
        content: "Uma trilha de aprendizagem baseada na sua experiência.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
