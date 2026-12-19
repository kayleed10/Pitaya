import htmlTemplates from "@/templates/routes/__root.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { KareProvider, useKare } from "@/components/kare-provider";

const renderHtml = createHtmlViews(htmlTemplates);

function NotFoundComponent() {
  const { t } = useKare();
  return renderHtml("NotFoundComponent", { t: t, Link: Link });
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const { t } = useKare();
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return renderHtml("ErrorComponent", {
    t: t,
    onClick: () => {
      router.invalidate();
      reset();
    },
  });
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Pitaya — Experiência que abre portas" },
      {
        name: "description",
        content: "Aprendizagem digital personalizada para profissionais experientes.",
      },
      { name: "author", content: "Pitaya" },
      { property: "og:site_name", content: "Pitaya" },
      { name: "application-name", content: "Pitaya" },
      { property: "og:title", content: "Pitaya — Experiência que abre portas" },
      {
        property: "og:description",
        content: "Aprendizagem digital personalizada para profissionais experientes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return renderHtml("RootShell", {
    HeadContent: HeadContent,
    children: children,
    Scripts: Scripts,
  });
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [queryClient, router]);

  return renderHtml("RootComponent", {
    QueryClientProvider: QueryClientProvider,
    client: queryClient,
    KareProvider: KareProvider,
    Outlet: Outlet,
  });
}
