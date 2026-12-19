import { createFileRoute } from "@tanstack/react-router";
import { ScreeningPage } from "@/components/screening-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
export const Route = createFileRoute("/_authenticated/triagem")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: ScreeningPage,
  head: () => ({
    meta: [
      { title: "Familiaridade digital | Pitaya" },
      { name: "description", content: "Reconheça suas ferramentas e conhecimentos atuais." },
      { property: "og:title", content: "Familiaridade digital | Pitaya" },
      { property: "og:description", content: "Reconheça suas ferramentas e conhecimentos atuais." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
