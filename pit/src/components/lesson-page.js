import htmlTemplates from "@/templates/components/lesson-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Eye, Sparkles, X } from "lucide-react";
import { lessonQueryOptions } from "@/lib/kare.queries";
import { gradePractice, saveLessonProgress } from "@/lib/learning.functions";
import { getBlueprint } from "@/lib/kare-content";
import { VisualQuestion } from "./visual-question";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
import { LifecycleProgress } from "./lifecycle-progress";
import { WorkplaceAssignment } from "./workplace-assignment";
import { WorkProductInput } from "./work-product-input";
import { parseWorkValue } from "@/lib/workplace-lessons";
import { spreadsheetAssignments } from "@/lib/workplace-lessons";
const renderHtml = createHtmlViews(htmlTemplates);
export function LessonPage({ lessonId }) {
  const { data: lesson } = useSuspenseQuery(lessonQueryOptions(lessonId));
  const { t, language } = useKare();
  const [step, setStep] = useState(Math.min(lesson.currentStep, lesson.questions.length + 1));
  const [selected, setSelected] = useState("");
  const [workValue, setWorkValue] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const grade = useServerFn(gradePractice);
  const save = useServerFn(saveLessonProgress);
  const navigate = useNavigate();
  const gradeMutation = useMutation({ mutationFn: grade });
  const saveMutation = useMutation({ mutationFn: save });
  const assignment = spreadsheetAssignments[lesson.competencyId];
  const blueprint = getBlueprint(lesson.competencyId);
  const questionIndex = step - 2;
  const question = lesson.questions[questionIndex];
  const check = async () => {
    if (!question || !selected) return;
    const result = await gradeMutation.mutateAsync({
      data: {
        questionId: question.id,
        selectedOption: selected,
        ...(parseWorkValue(workValue) === undefined
          ? {}
          : { workValue: parseWorkValue(workValue) }),
      },
    });
    setFeedback({ correct: result.correct, explanation: result.explanation });
    if (result.correct) setCorrectCount((value) => value + 1);
  };
  const next = async () => {
    if (step >= 2 && !feedback) {
      await check();
      return;
    }
    if (step === lesson.questions.length + 1) {
      await saveMutation.mutateAsync({
        data: {
          lessonId: lesson.id,
          currentStep: lesson.questions.length + 2,
          status: "completed",
          score: Math.round((correctCount / Math.max(1, lesson.questions.length)) * 100),
        },
      });
      await navigate({ to: "/conclusao", search: { lesson: lessonId } });
      return;
    }
    const nextStep = step + 1;
    await saveMutation.mutateAsync({
      data: { lessonId: lesson.id, currentStep: nextStep, status: "in_progress" },
    });
    setStep(nextStep);
    setSelected("");
    setFeedback(null);
    setWorkValue("");
  };
  return renderHtml("LessonPage", {
    Link: Link,
    ArrowLeft: ArrowLeft,
    t: t,
    LifecycleProgress: LifecycleProgress,
    current: 3,
    PageHeader: PageHeader,
    eyebrow: lesson.aiGenerated
      ? t(
          "Explicação personalizada por IA · conteúdo revisado",
          "AI-personalized explanation · reviewed content",
        )
      : t("Conteúdo educacional revisado", "Reviewed educational content"),
    title: assignment
      ? (blueprint?.title[language] ?? lesson.title[language])
      : lesson.title[language],
    description: assignment
      ? (blueprint?.summary[language] ?? lesson.objective[language])
      : lesson.objective[language],
    items: Array.from({ length: lesson.questions.length + 2 }, (_, index) => index).map((item) =>
      renderHtml("LessonPage-2", {
        key: item,
        className: `h-2 flex-1 rounded-full ${item <= step ? "bg-pitaya" : "bg-secondary"}`,
      }),
    ),
    WorkplaceAssignment: WorkplaceAssignment,
    competencyId: lesson.competencyId,
    conditional:
      step === 0 &&
      renderHtml("LessonPage-3", {
        Sparkles: Sparkles,
        t: t,
        conditional: assignment ? assignment.deliverable[language] : lesson.relevance[language],
        conditional2: assignment
          ? t(
              "Suas decisões precisam atender aos critérios da gerente e permitir uma conferência independente. Consulte a planilha e os conhecimentos necessários antes de avançar.",
              "Your decisions must meet the manager’s criteria and allow independent checking. Review the sheet and background knowledge before proceeding.",
            )
          : lesson.explanation[language],
      }),
    conditional2:
      step === 1 &&
      renderHtml("LessonPage-4", {
        Eye: Eye,
        t: t,
        items: (assignment ? assignment.background : lesson.demonstrationSteps).map((item, index) =>
          renderHtml("LessonPage-5", {
            key: item.pt,
            conditional: index + 1,
            content: item[language],
          }),
        ),
      }),
    conditional3:
      step >= 2 &&
      question &&
      renderHtml("LessonPage-6", {
        conditional: assignment
          ? `${t("Etapa da tarefa", "Assignment stage")} ${questionIndex + 1} / ${lesson.questions.length}`
          : questionIndex === 0
            ? t("Prática visual guiada", "Guided visual practice")
            : t("Prática em uma situação de trabalho", "Workplace scenario practice"),
        VisualQuestion: VisualQuestion,
        question: question,
        selected: selected,
        onSelect: (value) => {
          if (!feedback) setSelected(value);
        },
        disabled: gradeMutation.isPending || !!feedback,
        WorkProductInput: WorkProductInput,
        question2: question,
        value: workValue,
        onChange: setWorkValue,
        disabled2: gradeMutation.isPending || !!feedback,
        conditional2:
          feedback &&
          renderHtml("LessonPage-7", {
            className: `mt-5 flex items-start gap-3 rounded-2xl p-4 ${feedback.correct ? "bg-accent text-success-foreground" : "bg-secondary text-secondary-foreground"}`,
            conditional: feedback.correct
              ? renderHtml("LessonPage-8", { Check: Check })
              : renderHtml("LessonPage-9", { X: X }),
            conditional2: feedback.correct
              ? t("Isso mesmo!", "That’s right!")
              : t("Vamos entender esta opção.", "Let’s understand this option."),
            content: feedback.explanation[language],
          }),
      }),
    disabled:
      (step >= 2 &&
        (!selected ||
          (!!question?.workProduct &&
            selected !== "D" &&
            parseWorkValue(workValue) === undefined))) ||
      gradeMutation.isPending ||
      saveMutation.isPending,
    onClick: next,
    conditional4:
      gradeMutation.isPending || saveMutation.isPending
        ? t("Salvando…", "Saving…")
        : step >= 2 && !feedback
          ? t("Verificar resposta", "Check answer")
          : step === lesson.questions.length + 1
            ? t("Concluir lição", "Complete lesson")
            : t("Continuar", "Continue"),
    ArrowRight: ArrowRight,
    conditional5:
      (gradeMutation.isError || saveMutation.isError) && renderHtml("LessonPage-10", { t: t }),
  });
}
