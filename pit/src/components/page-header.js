import htmlTemplates from "@/templates/components/page-header.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { ArrowLeft, Volume2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
export function PageHeader({ eyebrow, title, description, backTo, backLabel }) {
  const { t, language, narrationRate } = useKare();
  const narrate = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${title}. ${description ?? ""}`);
    utterance.lang = language === "pt" ? "pt-BR" : "en-US";
    utterance.rate = narrationRate;
    window.speechSynthesis.speak(utterance);
  };
  return renderHtml("PageHeader", {
    conditional:
      backTo &&
      renderHtml("PageHeader-2", {
        Link: Link,
        to: backTo,
        ArrowLeft: ArrowLeft,
        conditional: backLabel ?? t("Voltar", "Back"),
      }),
    conditional2: eyebrow && renderHtml("PageHeader-3", { eyebrow: eyebrow }),
    title: title,
    conditional3: description && renderHtml("PageHeader-4", { description: description }),
    onClick: narrate,
    t: t,
    Volume2: Volume2,
  });
}
