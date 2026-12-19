import htmlTemplates from "@/templates/components/passport-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Award, ArrowRight, ShieldCheck } from "lucide-react";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { getCompetency } from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
import { PlantIllustration } from "./plant-illustration";
const renderHtml = createHtmlViews(htmlTemplates);
export function PassportPage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language } = useKare();
  return renderHtml("PassportPage", {
    PageHeader: PageHeader,
    t: t,
    ShieldCheck: ShieldCheck,
    conditional:
      data.credentials.length === 0
        ? renderHtml("PassportPage-2", {
            Award: Award,
            t: t,
            Link: Link,
            ArrowRight: ArrowRight,
            PlantIllustration: PlantIllustration,
            stage: 3,
          })
        : renderHtml("PassportPage-3", {
            items: data.credentials.map((credential) =>
              renderHtml("PassportPage-4", {
                Link: Link,
                key: credential.id,
                params: { credentialId: credential.id },
                Award: Award,
                t: t,
                content: getCompetency(credential.competencyId)?.name[language],
                score: credential.score,
                content2: new Date(credential.issuedAt).toLocaleDateString(
                  language === "pt" ? "pt-BR" : "en-US",
                ),
                ArrowRight: ArrowRight,
              }),
            ),
          }),
  });
}
