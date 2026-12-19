import htmlTemplates from "@/templates/routes/index.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Globe2,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BotanicalCorner, Logo } from "@/components/kare-brand";
import { LiaIllustration } from "@/components/lia-illustration";
import { LifecycleProgress } from "@/components/lifecycle-progress";
import { useKare } from "@/components/kare-provider";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
      { title: "Pitaya — Experiência que abre portas" },
      {
        name: "description",
        content:
          "Aprendizagem digital personalizada que reconhece a experiência de profissionais maduros.",
      },
      { property: "og:title", content: "Pitaya — Experiência que abre portas" },
      {
        property: "og:description",
        content:
          "Aprendizagem digital personalizada que reconhece a experiência de profissionais maduros.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function LandingPage() {
  const { t, language, setLanguage } = useKare();
  return renderHtml("LandingPage", {
    Link: Link,
    Logo: Logo,
    t: t,
    Link2: Link,
    onClick: () => setLanguage(language === "pt" ? "en" : "pt"),
    Globe2: Globe2,
    conditional: language === "pt" ? "EN" : "PT",
    Link3: Link,
    BotanicalCorner: BotanicalCorner,
    Leaf: Leaf,
    Link4: Link,
    ArrowRight: ArrowRight,
    Link5: Link,
    Sparkles: Sparkles,
    Check: Check,
    LiaIllustration: LiaIllustration,
    LifecycleProgress: LifecycleProgress,
    current: 0,
    items: [
      {
        icon: HeartHandshake,
        title: t("Sua experiência conta", "Your experience counts"),
        body: t(
          "Trabalho formal, informal, comunitário e empreendedorismo são reconhecidos como conhecimento profissional.",
          "Formal, informal, community and entrepreneurial work all count as professional experience.",
        ),
      },
      {
        icon: Sparkles,
        title: t("Aprenda o que faz sentido", "Learn what matters"),
        body: t(
          "Um diagnóstico visual encontra seus pontos fortes. A IA personaliza explicações usando lições revisadas.",
          "A visual diagnostic finds your strengths. AI personalizes explanations using reviewed lessons.",
        ),
      },
      {
        icon: ShieldCheck,
        title: t("Privacidade desde o início", "Privacy from the start"),
        body: t(
          "Sem endereço exato, dados bancários ou decisões automáticas de contratação. Você controla suas credenciais.",
          "No exact address, banking data or automated hiring decisions. You control your credentials.",
        ),
      },
    ].map((item) =>
      renderHtml("LandingPage-2", {
        key: item.title,
        item_icon: item.icon,
        title: item.title,
        body: item.body,
      }),
    ),
    Link6: Link,
    ArrowRight2: ArrowRight,
  });
}
