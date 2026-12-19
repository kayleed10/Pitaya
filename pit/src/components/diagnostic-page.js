import htmlTemplates from "@/templates/components/diagnostic-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { diagnosticQueryOptions } from "@/lib/kare.queries";
import { submitDiagnosticResponse } from "@/lib/diagnostic.functions";
import { VisualQuestion } from "./visual-question";
import { useKare } from "./kare-provider";
import { LifecycleProgress } from "./lifecycle-progress";
import { QuizInstructions } from "./quiz-instructions";
const renderHtml = createHtmlViews(htmlTemplates);
export function DiagnosticPage() {
  const [instructionsRead, setInstructionsRead] = useState(false);
  const { data } = useSuspenseQuery(diagnosticQueryOptions());
  const [state, setState] = useState(data);
  const [selected, setSelected] = useState("");
  const { t } = useKare();
  const submit = useServerFn(submitDiagnosticResponse);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const mutation = useMutation({ mutationFn: submit });
  const next = async () => {
    if (!state.question || !selected) return;
    const result = await mutation.mutateAsync({
      data: { attemptId: state.attemptId, questionId: state.question.id, selectedOption: selected },
    });
    queryClient.setQueryData(["kare-diagnostic"], result);
    setState(result);
    setSelected("");
    if (result.status === "completed") await navigate({ to: "/resultados" });
  };
  if (state.status === "completed")
    return renderHtml("DiagnosticPage", {
      t: t,
      onClick: () => navigate({ to: "/resultados" }),
      ArrowRight: ArrowRight,
    });
  if (!instructionsRead)
    return renderHtml("DiagnosticPage-2", {
      QuizInstructions: QuizInstructions,
      onStart: () => setInstructionsRead(true),
      t: t,
    });
  return renderHtml("DiagnosticPage-3", {
    LifecycleProgress: LifecycleProgress,
    current: 1,
    HeartHandshake: HeartHandshake,
    t: t,
    conditional: state.currentIndex + 1,
    total: state.total,
    style: { width: `${((state.currentIndex + 1) / state.total) * 100}%` },
    conditional2:
      state.question &&
      renderHtml("DiagnosticPage-4", {
        VisualQuestion: VisualQuestion,
        key: state.question.id,
        question: state.question,
        selected: selected,
        onSelect: setSelected,
        disabled: mutation.isPending,
        disabled2: !selected || mutation.isPending,
        onClick: next,
        conditional: mutation.isPending
          ? t("Salvando…", "Saving…")
          : t("Confirmar e continuar", "Confirm and continue"),
        ArrowRight: ArrowRight,
        conditional2: mutation.isError && renderHtml("DiagnosticPage-5", { t: t }),
      }),
  });
}
