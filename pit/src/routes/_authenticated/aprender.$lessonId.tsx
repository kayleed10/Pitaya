import htmlTemplates from "@/templates/routes/_authenticated/aprender.$lessonId.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute } from "@tanstack/react-router";
import { LessonPage } from "@/components/lesson-page";
import { useKare } from "@/components/kare-provider";
import { lessonQueryOptions } from "@/lib/kare.queries";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/_authenticated/aprender/$lessonId")({
  pendingMs: 0,
  pendingComponent: LessonPending,
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(lessonQueryOptions(params.lessonId)),
  component: LessonRoute,
  head: () => ({
    meta: [
      { title: "Lição | Pitaya" },
      { name: "description", content: "Lição interativa com demonstração e prática visual." },
      { property: "og:title", content: "Lição | Pitaya" },
      {
        property: "og:description",
        content: "Lição interativa com demonstração e prática visual.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function LessonPending() {
  const { t } = useKare();
  return renderHtml("LessonPending", { t: t });
}
function LessonRoute() {
  const { lessonId } = Route.useParams();
  return renderHtml("LessonRoute", { LessonPage: LessonPage, lessonId: lessonId });
}
