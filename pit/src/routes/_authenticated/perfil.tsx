import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/profile-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
export const Route = createFileRoute("/_authenticated/perfil")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: ProfilePage,
  head: () => ({
    meta: [
      { title: "Perfil e acessibilidade | Pitaya" },
      {
        name: "description",
        content: "Gerencie seus dados essenciais e preferências de acessibilidade.",
      },
      { property: "og:title", content: "Perfil e acessibilidade | Pitaya" },
      {
        property: "og:description",
        content: "Gerencie seus dados essenciais e preferências de acessibilidade.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
