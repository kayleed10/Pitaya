import htmlTemplates from "@/templates/components/app-shell.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  BriefcaseBusiness,
  Flower2,
  Home,
  LogOut,
  MessageCircle,
  Plus,
  UserRound,
  BookOpen,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useKare } from "./kare-provider";
import { Logo } from "./kare-brand";
import { CompanionPanel } from "./companion-panel";
const renderHtml = createHtmlViews(htmlTemplates);
const nav = [
  { to: "/inicio", pt: "Início", en: "Home", icon: Home },
  { to: "/aprender", pt: "Aprender", en: "Learn", icon: BookOpen },
  { to: "/jardim", pt: "Meu Jardim", en: "My Garden", icon: Flower2 },
  { to: "/oportunidades", pt: "Oportunidades", en: "Opportunities", icon: BriefcaseBusiness },
  { to: "/perfil", pt: "Perfil", en: "Profile", icon: UserRound },
];
export function AppShell({ children }) {
  const { t, language, setLanguage, fontScale, updatePreferences } = useKare();
  const [companionOpen, setCompanionOpen] = useState(false);
  const location = useLocation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/entrar", replace: true });
  };
  return renderHtml("AppShell", {
    t: t,
    Link: Link,
    aria_label: `Pitaya — ${t("Início", "Home")}`,
    Logo: Logo,
    items: nav.map((item) =>
      renderHtml("AppShell-2", {
        Link: Link,
        key: item.to,
        to: item.to,
        activeProps: { className: "bg-secondary text-primary" },
        inactiveProps: { className: "text-foreground hover:bg-muted" },
        activeOptions: { exact: item.to === "/inicio" },
        item_icon: item.icon,
        content: t(item.pt, item.en),
      }),
    ),
    Link2: Link,
    Flower2: Flower2,
    onClick: signOut,
    LogOut: LogOut,
    Link3: Link,
    aria_label2: `Pitaya — ${t("Início", "Home")}`,
    Logo2: Logo,
    onClick2: () =>
      updatePreferences({
        fontScale: fontScale >= 1.25 ? 1 : Math.round((fontScale + 0.125) * 1000) / 1000,
      }),
    Plus: Plus,
    onClick3: () => setLanguage(language === "pt" ? "en" : "pt"),
    conditional: language === "pt" ? "EN" : "PT",
    children: children,
    items2: nav.map((item) =>
      renderHtml("AppShell-3", {
        Link: Link,
        key: item.to,
        to: item.to,
        activeProps: { className: "text-pitaya" },
        activeOptions: { exact: item.to === "/inicio" },
        item_icon: item.icon,
        content: t(item.pt, item.en),
      }),
    ),
    onClick4: () => setCompanionOpen(true),
    MessageCircle: MessageCircle,
    conditional2:
      companionOpen &&
      renderHtml("AppShell-4", {
        CompanionPanel: CompanionPanel,
        pageContext: location.pathname,
        onClose: () => setCompanionOpen(false),
      }),
  });
}
