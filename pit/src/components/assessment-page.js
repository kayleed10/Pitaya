import htmlTemplates from "@/templates/components/assessment-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, RotateCcw, ShieldCheck } from "lucide-react";
import { assessmentQueryOptions } from "@/lib/kare.queries";
import { submitAssessment } from "@/lib/learning.functions";
import { VisualQuestion } from "./visual-question";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
const renderHtml = createHtmlViews(htmlTemplates);
export function AssessmentPage({ competencyId }) {
  const { data } = useSuspenseQuery(assessmentQueryOptions(competencyId));
  const { t } = useKare();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const submit = useServerFn(submitAssessment);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kare-bootstrap"] });
      queryClient.invalidateQueries({ queryKey: ["kare-credentials"] });
    },
  });
  const question = data.questions[index];
  const next = async () => {
    if (!question || !selected) return;
    const nextAnswers = { ...answers, [question.id]: selected };
    setAnswers(nextAnswers);
    if (index < data.questions.length - 1) {
      setIndex((value) => value + 1);
      setSelected("");
    } else {
      const assessmentResult = await mutation.mutateAsync({
        data: { competencyId, answers: nextAnswers },
      });
      setResult(assessmentResult);
    }
  };
  const retry = () => {
    setResult(null);
    setIndex(0);
    setSelected("");
    setAnswers({});
  };
  if (result)
    return renderHtml("AssessmentPage", {
      conditional: result.passed
        ? renderHtml("AssessmentPage-2", { Award: Award })
        : renderHtml("AssessmentPage-3", { RotateCcw: RotateCcw }),
      conditional2: result.passed
        ? t("Seu conhecimento virou fruto.", "Your knowledge has borne fruit.")
        : t("Vamos revisar e tentar de novo.", "Let’s review and try again."),
      t: t,
      score: result.score,
      conditional3: result.passed
        ? t(
            "Você atingiu 80% e recebeu uma microcredencial interna Pitaya de conhecimento. Ela não representa certificação oficial ou domínio prático.",
            "You reached 80% and earned an internal Pitaya knowledge microcredential. It is not official certification or practical mastery.",
          )
        : t(
            "Não houve penalidade. Revise a lição e refaça a avaliação quando estiver pronta(o).",
            "There is no penalty. Review the lesson and retake the assessment when ready.",
          ),
      conditional4:
        result.passed && result.credentialId
          ? renderHtml("AssessmentPage-4", {
              Link: Link,
              params: { credentialId: result.credentialId },
              t: t,
              ArrowRight: ArrowRight,
            })
          : renderHtml("AssessmentPage-5", { Link: Link, t: t, onClick: retry }),
    });
  return renderHtml("AssessmentPage-6", {
    PageHeader: PageHeader,
    t: t,
    ShieldCheck: ShieldCheck,
    conditional: index + 1,
    length: data.questions.length,
    style: { width: `${((index + 1) / data.questions.length) * 100}%` },
    conditional2:
      question &&
      renderHtml("AssessmentPage-7", {
        VisualQuestion: VisualQuestion,
        key: question.id,
        question: question,
        selected: selected,
        onSelect: setSelected,
        disabled: mutation.isPending,
        onClick: next,
        disabled2: !selected || mutation.isPending,
        conditional: mutation.isPending
          ? t("Corrigindo no servidor…", "Grading on the server…")
          : index === data.questions.length - 1
            ? t("Enviar avaliação", "Submit assessment")
            : t("Próxima questão", "Next question"),
        ArrowRight: ArrowRight,
        conditional2: mutation.isError && renderHtml("AssessmentPage-8", { t: t }),
      }),
  });
}
