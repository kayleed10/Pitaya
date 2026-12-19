import htmlTemplates from "@/templates/components/completion-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, Check } from "lucide-react";
import { getBlueprint } from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { PlantIllustration } from "./plant-illustration";
import { LiaIllustration } from "./lia-illustration";
const renderHtml = createHtmlViews(htmlTemplates);
export function CompletionPage({ lessonId }) {
  const { t, language } = useKare();
  const blueprint = lessonId ? getBlueprint(lessonId) : undefined;
  return renderHtml("CompletionPage", {
    Check: Check,
    t: t,
    conditional: blueprint
      ? t(
          "Você concluiu “" +
            blueprint.title[language] +
            "”. Seu progresso foi salvo e sua planta cresceu — sem pressa e sem comparação.",
          "You completed “" +
            blueprint.title[language] +
            "”. Your progress was saved and your plant grew — at your pace, with no comparison.",
        )
      : t(
          "Sua lição foi concluída e o progresso foi salvo.",
          "Your lesson is complete and progress was saved.",
        ),
    PlantIllustration: PlantIllustration,
    stage: 3,
    LiaIllustration: LiaIllustration,
    conditional2: blueprint?.hasAssessment
      ? renderHtml("CompletionPage-2", {
          Award: Award,
          t: t,
          Link: Link,
          params: { competencyId: blueprint.competencyId },
          ArrowRight: ArrowRight,
        })
      : renderHtml("CompletionPage-3", { Link: Link, t: t, ArrowRight: ArrowRight }),
    Link: Link,
  });
}
