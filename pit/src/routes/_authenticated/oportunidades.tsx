import htmlTemplates from "@/templates/routes/_authenticated/oportunidades.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, Outlet } from "@tanstack/react-router";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/_authenticated/oportunidades")({
  component: () => renderHtml("Route", { Outlet: Outlet }),
});
