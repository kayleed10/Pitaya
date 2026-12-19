import htmlTemplates from "@/templates/components/learn-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock3, Sparkles } from "lucide-react";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { getBlueprint, getCompetency } from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
const renderHtml = createHtmlViews(htmlTemplates);
export function LearnPage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language } = useKare();
  const lessons = (data.learningPath?.lessonIds ?? [])
    .map((id) => getBlueprint(id))
    .filter((item) => item !== undefined);
  return renderHtml("LearnPage", {
    PageHeader: PageHeader,
    t: t,
    conditional: !data.learningPath
      ? renderHtml("LearnPage-2", { t: t, Link: Link, ArrowRight: ArrowRight })
      : renderHtml("LearnPage-3", {
          Sparkles: Sparkles,
          conditional: language === "pt" ? data.learningPath.title : data.learningPath.titleEn,
          conditional2: language === "pt" ? data.learningPath.summary : data.learningPath.summaryEn,
          conditional3: data.learningPath.aiGenerated
            ? t(
                "Personalizada por IA com competências revisadas.",
                "AI-personalized using reviewed competencies.",
              )
            : t(
                "Trilha curada de contingência; a IA não estava disponível.",
                "Reviewed fallback pathway; AI was unavailable.",
              ),
          items: lessons.map((lesson, index) => {
            const competency = getCompetency(lesson.competencyId);
            const complete = data.progress.some(
              (item) => item.status === "completed" && item.competencyId === lesson.competencyId,
            );
            return renderHtml("LearnPage-4", {
              key: lesson.id,
              content: competency?.category[language],
              conditional: complete && renderHtml("LearnPage-5", { Check: Check, t: t }),
              content2: lesson.title[language],
              content3: lesson.summary[language],
              Clock3: Clock3,
              duration: lesson.duration,
              t: t,
              Link: Link,
              params: { lessonId: lesson.id },
              conditional2: complete
                ? t("Revisar lição", "Review lesson")
                : index === 0
                  ? t("Começar primeira lição", "Start first lesson")
                  : t("Abrir lição", "Open lesson"),
              ArrowRight: ArrowRight,
            });
          }),
        }),
  });
}
