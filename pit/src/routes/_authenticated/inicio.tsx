import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";

export const Route = createFileRoute("/_authenticated/inicio")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: DashboardPage,
  head: () => ({
    meta: [
      { title: "Início | Pitaya" },
      { name: "description", content: "Seu jardim de aprendizagem digital profissional." },
      { property: "og:title", content: "Início | Pitaya" },
      { property: "og:description", content: "Seu jardim de aprendizagem digital profissional." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
