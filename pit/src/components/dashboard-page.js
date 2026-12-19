import htmlTemplates from "@/templates/components/dashboard-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, BookOpen, BriefcaseBusiness, Clock3 } from "lucide-react";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { demoJobs, getBlueprint } from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { LiaIllustration } from "./lia-illustration";
import { LifecycleProgress } from "./lifecycle-progress";
import { PageHeader } from "./page-header";
const renderHtml = createHtmlViews(htmlTemplates);
export function DashboardPage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language } = useKare();
  const firstLesson = getBlueprint(data.learningPath?.lessonIds[0] ?? "lesson-eml-forward");
  const completed = data.progress.filter((item) => item.status === "completed").length;
  const stage = data.credentials.length > 0 ? 4 : completed > 0 ? 3 : data.learningPath ? 2 : 1;
  return renderHtml("DashboardPage", {
    PageHeader: PageHeader,
    t: t,
    title: `${t("Olá", "Hello")}, ${data.profile?.preferredName ?? ""}!`,
    LifecycleProgress: LifecycleProgress,
    current: stage,
    conditional: firstLesson?.title[language] ?? "",
    content: firstLesson?.summary[language],
    Clock3: Clock3,
    conditional2: firstLesson?.duration ?? 12,
    Link: Link,
    to: data.learningPath ? "/aprender" : "/trilha",
    conditional3: data.learningPath
      ? t("Continuar aprendendo", "Continue learning")
      : t("Criar minha trilha", "Create my pathway"),
    ArrowRight: ArrowRight,
    LiaIllustration: LiaIllustration,
    LiaIllustration2: LiaIllustration,
    Link2: Link,
    BookOpen: BookOpen,
    completed: completed,
    Link3: Link,
    Award: Award,
    length: data.credentials.length,
    Link4: Link,
    BriefcaseBusiness: BriefcaseBusiness,
    length2: demoJobs.length,
  });
}
