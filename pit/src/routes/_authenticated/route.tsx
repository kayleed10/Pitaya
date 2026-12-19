import htmlTemplates from "@/templates/routes/_authenticated/route.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/app-shell";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/entrar" });
  },
  component: () => renderHtml("Route", { AppShell: AppShell, Outlet: Outlet }),
});
