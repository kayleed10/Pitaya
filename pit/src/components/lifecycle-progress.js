import htmlTemplates from "@/templates/components/lifecycle-progress.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { Apple, Check, Flower2, Leaf, Sprout } from "lucide-react";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
const icons = [Sprout, Leaf, Flower2, Flower2, Apple];
const labels = [
  ["Semente", "Seed"],
  ["Cuidado", "Care"],
  ["Botão", "Bud"],
  ["Flor", "Flower"],
  ["Fruto", "Fruit"],
];
const actions = [
  ["Descobrir", "Discover"],
  ["Compreender", "Understand"],
  ["Personalizar", "Personalize"],
  ["Desenvolver", "Develop"],
  ["Oportunidade", "Opportunity"],
];
export function LifecycleProgress({ current = 0, compact = false }) {
  const { t } = useKare();
  return renderHtml("LifecycleProgress", {
    t: t,
    items: labels.map((label, index) => {
      const Icon = icons[index] ?? Sprout;
      const complete = index < current;
      const active = index === current;
      return renderHtml("LifecycleProgress-2", {
        key: label[0],
        aria_current: active ? "step" : undefined,
        className: `mb-2 flex size-11 items-center justify-center rounded-full border-2 ${active ? "border-pitaya bg-secondary text-primary" : complete ? "border-leaf bg-accent text-success-foreground" : "border-border bg-card text-muted-foreground"}`,
        conditional: complete
          ? renderHtml("LifecycleProgress-3", { Check: Check })
          : renderHtml("LifecycleProgress-4", { Icon: Icon }),
        className2: `text-sm font-bold ${active ? "text-primary" : "text-foreground"}`,
        content: t(label[0] ?? "", label[1] ?? ""),
        conditional2:
          !compact &&
          renderHtml("LifecycleProgress-5", {
            content: t(actions[index]?.[0] ?? "", actions[index]?.[1] ?? ""),
          }),
        conditional3:
          index < labels.length - 1 &&
          renderHtml("LifecycleProgress-6", {
            className: `mb-10 h-0.5 flex-1 ${complete ? "bg-leaf" : "bg-border"}`,
          }),
      });
    }),
  });
}
