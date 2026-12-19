import htmlTemplates from "@/templates/components/visual-question.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { Minus, Plus, RotateCcw, Volume2 } from "lucide-react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
function EmailTraining() {
  const { t } = useKare();
  return renderHtml("EmailTraining", { t: t });
}
function SpreadsheetTraining() {
  const { t } = useKare();
  const cells = [
    t("Item", "Item"),
    t("Valor", "Amount"),
    t("Total", "Total"),
    t("Transporte", "Transport"),
    "R$ 24,00",
    "",
    t("Material", "Materials"),
    "R$ 80,00",
    "",
    t("Alimentação", "Food"),
    "R$ 45,00",
    "",
    t("Internet", "Internet"),
    "R$ 60,00",
    "R$ 209,00",
  ];
  return renderHtml("SpreadsheetTraining", {
    t: t,
    items: cells.map((cell, index) =>
      renderHtml("SpreadsheetTraining-2", { key: index, cell: cell }),
    ),
  });
}
function DriveTraining() {
  const { t } = useKare();
  return renderHtml("DriveTraining", { t: t });
}
function TrainingInterface({ visual }) {
  if (visual.kind === "email")
    return renderHtml("TrainingInterface", { EmailTraining: EmailTraining });
  if (visual.kind === "spreadsheet")
    return renderHtml("TrainingInterface-2", { SpreadsheetTraining: SpreadsheetTraining });
  return renderHtml("TrainingInterface-3", { DriveTraining: DriveTraining });
}
export function VisualQuestion({ question, selected, onSelect, disabled = false }) {
  const { language, t, narrationRate } = useKare();
  const [zoomKey, setZoomKey] = useState(0);
  const visual = question.visual;
  const narrate = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${question.prompt[language]} ${question.options.map((item) => `${item.id}. ${item.label[language]}`).join(". ")}`,
    );
    utterance.lang = language === "pt" ? "pt-BR" : "en-US";
    utterance.rate = narrationRate;
    window.speechSynthesis.speak(utterance);
  };
  return renderHtml("VisualQuestion", {
    content: question.prompt[language],
    onClick: narrate,
    t: t,
    Volume2: Volume2,
    conditional:
      visual &&
      renderHtml("VisualQuestion-2", {
        t: t,
        onClick: () => setZoomKey((value) => value + 1),
        RotateCcw: RotateCcw,
        TransformWrapper: TransformWrapper,
        key: zoomKey,
        initialScale: 1,
        minScale: 1,
        maxScale: 2.5,
        wheel: { step: 0.06 },
        pinch: { step: 5 },
        content: ({ zoomIn, zoomOut, resetTransform }) =>
          renderHtml("VisualQuestion-3", {
            onClick: () => zoomOut(),
            t: t,
            Minus: Minus,
            onClick2: () => zoomIn(),
            Plus: Plus,
            onClick3: () => resetTransform(),
            TransformComponent: TransformComponent,
            wrapperStyle: { width: "100%" },
            contentStyle: { width: "100%" },
            TrainingInterface: TrainingInterface,
            visual: visual,
            items: question.options
              .filter((item) => item.hotspot && item.label.pt !== "Ainda não sei")
              .map((item) =>
                renderHtml("VisualQuestion-4", {
                  key: item.id,
                  disabled: disabled,
                  onClick: () => onSelect(item.id),
                  aria_label: `${item.id}: ${item.label[language]}`,
                  aria_pressed: selected === item.id,
                  className: `absolute flex size-[8%] min-h-8 min-w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-card font-bold shadow-lg transition ${selected === item.id ? "bg-primary text-primary-foreground ring-4 ring-pitaya" : "bg-pitaya text-primary-foreground hover:bg-primary"}`,
                  style: { left: `${item.hotspot?.x ?? 50}%`, top: `${item.hotspot?.y ?? 50}%` },
                  id: item.id,
                }),
              ),
          }),
        content2: visual.alt[language],
        href: visual.sourceUrl,
        conditional: language === "pt" ? visual.application : visual.applicationEn,
      }),
    items: question.options.map((item) =>
      renderHtml("VisualQuestion-5", {
        key: item.id,
        disabled: disabled,
        onClick: () => onSelect(item.id),
        aria_pressed: selected === item.id,
        className: `flex min-h-16 items-center gap-4 rounded-2xl border-2 p-4 text-left font-semibold transition ${selected === item.id ? "border-pitaya bg-secondary text-primary" : "border-border bg-card hover:border-pitaya"}`,
        className2: `flex size-9 shrink-0 items-center justify-center rounded-full ${selected === item.id ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`,
        id: item.id,
        content: item.label[language],
      }),
    ),
  });
}
