import { createFileRoute } from "@tanstack/react-router";
import { LearnPage } from "@/components/learn-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
export const Route = createFileRoute("/_authenticated/aprender/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: LearnPage,
  head: () => ({
    meta: [
      { title: "Aprender | Pitaya" },
      { name: "description", content: "Lições digitais personalizadas para o trabalho." },
      { property: "og:title", content: "Aprender | Pitaya" },
      { property: "og:description", content: "Lições digitais personalizadas para o trabalho." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
