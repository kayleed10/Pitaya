import htmlTemplates from "@/templates/routes/cadastro.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/auth-form";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/cadastro")({
  component: () => renderHtml("Route", { AuthForm: AuthForm }),
  head: () => ({
    meta: [
      { title: "Criar conta | Pitaya" },
      { name: "description", content: "Comece sua jornada de aprendizagem digital com Pitaya." },
      { property: "og:title", content: "Criar conta | Pitaya" },
      {
        property: "og:description",
        content: "Comece sua jornada de aprendizagem digital com Pitaya.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
