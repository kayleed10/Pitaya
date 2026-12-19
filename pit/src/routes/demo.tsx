import { createFileRoute } from "@tanstack/react-router";
import { DemoExperience } from "@/components/demo-experience";
export const Route = createFileRoute("/demo")({
  component: DemoExperience,
  head: () => ({
    meta: [
      { title: "Demonstração | Pitaya" },
      {
        name: "description",
        content:
          "Explore o perfil de demonstração de Marlene e sua trilha personalizada sem dados pessoais.",
      },
      { property: "og:title", content: "Demonstração | Pitaya" },
      {
        property: "og:description",
        content:
          "Explore o perfil de demonstração de Marlene e sua trilha personalizada sem dados pessoais.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
