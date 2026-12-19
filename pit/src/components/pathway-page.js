import htmlTemplates from "@/templates/components/pathway-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { generateLearningPath } from "@/lib/learning.functions";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { getBlueprint } from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { LiaIllustration } from "./lia-illustration";
import { LifecycleProgress } from "./lifecycle-progress";
import { PageHeader } from "./page-header";
const renderHtml = createHtmlViews(htmlTemplates);
export function PathwayPage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language } = useKare();
  const generate = useServerFn(generateLearningPath);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: () => generate(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["kare-bootstrap"] });
      await navigate({ to: "/inicio" });
    },
  });
  return renderHtml("PathwayPage", {
    PageHeader: PageHeader,
    t: t,
    LifecycleProgress: LifecycleProgress,
    current: 2,
    conditional: data.learningPath
      ? renderHtml("PathwayPage-2", {
          Check: Check,
          t: t,
          conditional: language === "pt" ? data.learningPath.title : data.learningPath.titleEn,
          conditional2: language === "pt" ? data.learningPath.summary : data.learningPath.summaryEn,
          items: data.learningPath.lessonIds.map((id, index) => {
            const lesson = getBlueprint(id);
            return lesson
              ? renderHtml("PathwayPage-3", {
                  key: id,
                  conditional: index + 1,
                  content: lesson.title[language],
                })
              : null;
          }),
          onClick: () => navigate({ to: "/inicio" }),
          ArrowRight: ArrowRight,
        })
      : renderHtml("PathwayPage-4", {
          t: t,
          disabled: mutation.isPending,
          onClick: () => mutation.mutate(),
          Sparkles: Sparkles,
          conditional: mutation.isPending
            ? t("Preparando sua trilha…", "Preparing your pathway…")
            : t("Gerar minha trilha", "Generate my pathway"),
          conditional2: mutation.isError && renderHtml("PathwayPage-5", { t: t }),
          LiaIllustration: LiaIllustration,
        }),
  });
}
