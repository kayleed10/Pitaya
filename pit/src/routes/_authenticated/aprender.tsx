import htmlTemplates from "@/templates/routes/_authenticated/aprender.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, Outlet } from "@tanstack/react-router";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/_authenticated/aprender")({
  component: () => renderHtml("Route", { Outlet: Outlet }),
});
