import htmlTemplates from "@/templates/routes/entrar.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/auth-form";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/entrar")({
  component: () => renderHtml("Route", { AuthForm: AuthForm }),
  head: () => ({
    meta: [
      { title: "Entrar | Pitaya" },
      { name: "description", content: "Acesse seu jardim de aprendizagem Pitaya." },
      { property: "og:title", content: "Entrar | Pitaya" },
      { property: "og:description", content: "Acesse seu jardim de aprendizagem Pitaya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
