import htmlTemplates from "@/templates/components/questionnaire-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Save, Volume2 } from "lucide-react";
import { questionnaireQuestions } from "@/lib/kare-content";
import { saveQuestionnaire } from "@/lib/profile.functions";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { useKare } from "./kare-provider";
import { LifecycleProgress } from "./lifecycle-progress";
const renderHtml = createHtmlViews(htmlTemplates);
export function QuestionnairePage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language, narrationRate } = useKare();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(data.questionnaire);
  const [saved, setSaved] = useState(false);
  const question = questionnaireQuestions[index] ?? questionnaireQuestions[0];
  const selected = answers[question.id] ?? [];
  const save = useServerFn(saveQuestionnaire);
  const navigate = useNavigate();
  const mutation = useMutation({ mutationFn: save });
  const choose = (id) => {
    setSaved(false);
    setAnswers((current) => {
      const existing = current[question.id] ?? [];
      const next = question.multiple
        ? existing.includes(id)
          ? existing.filter((item) => item !== id)
          : [...existing, id]
        : [id];
      return { ...current, [question.id]: next };
    });
  };
  const persist = async (completed) => {
    await mutation.mutateAsync({ data: { answers, completed } });
    setSaved(true);
    return completed;
  };
  const next = async () => {
    if (index === questionnaireQuestions.length - 1) {
      await persist(true);
      await navigate({ to: "/triagem" });
    } else {
      await persist(false);
      setIndex((value) => value + 1);
    }
  };
  const narrate = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${question.title[language]}. ${question.options.map((item) => item.label[language]).join(". ")}`,
    );
    utterance.lang = language === "pt" ? "pt-BR" : "en-US";
    utterance.rate = narrationRate;
    window.speechSynthesis.speak(utterance);
  };
  return renderHtml("QuestionnairePage", {
    LifecycleProgress: LifecycleProgress,
    current: 0,
    t: t,
    conditional: index + 1,
    length: questionnaireQuestions.length,
    style: { width: `${((index + 1) / questionnaireQuestions.length) * 100}%` },
    content: question.title[language],
    conditional2:
      question.hint && renderHtml("QuestionnairePage-2", { content: question.hint[language] }),
    conditional3: question.multiple
      ? t("Escolha uma ou mais opções.", "Choose one or more options.")
      : t("Escolha uma opção.", "Choose one option."),
    onClick: narrate,
    Volume2: Volume2,
    aria_label: question.title[language],
    items: question.options.map((item) => {
      const active = selected.includes(item.id);
      return renderHtml("QuestionnairePage-3", {
        key: item.id,
        onClick: () => choose(item.id),
        aria_pressed: active,
        className: `flex min-h-16 items-center gap-3 rounded-2xl border-2 p-4 text-left font-semibold ${active ? "border-pitaya bg-secondary text-primary" : "border-border bg-card hover:border-pitaya"}`,
        className2: `flex size-7 shrink-0 items-center justify-center rounded-full border ${active ? "border-primary bg-primary text-primary-foreground" : "border-border"}`,
        conditional: active && renderHtml("QuestionnairePage-4", { Check: Check }),
        content: item.label[language],
      });
    }),
    conditional4: mutation.isError && renderHtml("QuestionnairePage-5", { t: t }),
    disabled: index === 0 || mutation.isPending,
    onClick2: () => setIndex((value) => Math.max(0, value - 1)),
    ArrowLeft: ArrowLeft,
    conditional5:
      !question.required &&
      renderHtml("QuestionnairePage-6", { disabled: mutation.isPending, onClick: next, t: t }),
    disabled2: (question.required && selected.length === 0) || mutation.isPending,
    onClick3: next,
    conditional6: mutation.isPending
      ? t("Salvando…", "Saving…")
      : index === questionnaireQuestions.length - 1
        ? t("Concluir questionário", "Finish questionnaire")
        : t("Salvar e continuar", "Save and continue"),
    ArrowRight: ArrowRight,
    onClick4: () => persist(false),
    disabled3: mutation.isPending,
    Save: Save,
    conditional7: saved && renderHtml("QuestionnairePage-7", { t: t }),
  });
}
