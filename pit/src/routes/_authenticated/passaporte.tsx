import { createFileRoute } from "@tanstack/react-router";
import { PassportPage } from "@/components/passport-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
export const Route = createFileRoute("/_authenticated/passaporte")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: PassportPage,
  head: () => ({
    meta: [
      { title: "Passaporte Digital | Pitaya" },
      { name: "description", content: "Suas microcredenciais Pitaya de conhecimento digital." },
      { property: "og:title", content: "Passaporte Digital | Pitaya" },
      {
        property: "og:description",
        content: "Suas microcredenciais Pitaya de conhecimento digital.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
