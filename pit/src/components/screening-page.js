import htmlTemplates from "@/templates/components/screening-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { saveQuestionnaire } from "@/lib/profile.functions";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
import { LifecycleProgress } from "./lifecycle-progress";
const renderHtml = createHtmlViews(htmlTemplates);
const areas = [
  { id: "documents", pt: "Documentos e e-mail", en: "Documents and email" },
  { id: "spreadsheets", pt: "Planilhas", en: "Spreadsheets" },
  { id: "files", pt: "Arquivos e downloads", en: "Files and downloads" },
  { id: "meetings", pt: "Reuniões on-line", en: "Online meetings" },
];
export function ScreeningPage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t } = useKare();
  const [familiarity, setFamiliarity] = useState({});
  const save = useServerFn(saveQuestionnaire);
  const navigate = useNavigate();
  const mutation = useMutation({ mutationFn: save });
  const submit = async () => {
    const answers = {
      ...data.questionnaire,
      familiarity: Object.entries(familiarity).map(([area, level]) => `${area}:${level}`),
    };
    await mutation.mutateAsync({ data: { answers, completed: true } });
    await navigate({ to: "/diagnostico" });
  };
  return renderHtml("ScreeningPage", {
    LifecycleProgress: LifecycleProgress,
    current: 1,
    PageHeader: PageHeader,
    t: t,
    items: areas.map((area) =>
      renderHtml("ScreeningPage-2", {
        key: area.id,
        content: t(area.pt, area.en),
        items: [
          { id: "new", pt: "Ainda não usei", en: "Not yet" },
          { id: "some", pt: "Já usei um pouco", en: "A little" },
          { id: "confident", pt: "Uso com confiança", en: "Confident" },
        ].map((level) =>
          renderHtml("ScreeningPage-3", {
            key: level.id,
            className: `flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 p-3 ${familiarity[area.id] === level.id ? "border-pitaya bg-secondary" : "border-border"}`,
            name: area.id,
            value: level.id,
            checked: familiarity[area.id] === level.id,
            onChange: () => setFamiliarity((current) => ({ ...current, [area.id]: level.id })),
            content: t(level.pt, level.en),
          }),
        ),
      }),
    ),
    disabled: Object.keys(familiarity).length < areas.length || mutation.isPending,
    onClick: submit,
    conditional: mutation.isPending
      ? t("Salvando…", "Saving…")
      : t("Começar diagnóstico", "Start diagnostic"),
    ArrowRight: ArrowRight,
  });
}
