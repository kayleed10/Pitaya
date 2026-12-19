import htmlTemplates from "@/templates/routes/verificar.$identifier.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, ShieldX } from "lucide-react";
import { verificationQueryOptions } from "@/lib/kare.queries";
import { Logo } from "@/components/kare-brand";
import { useKare } from "@/components/kare-provider";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/verificar/$identifier")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(verificationQueryOptions(params.identifier)),
  component: VerificationPage,
  head: () => ({
    meta: [
      { title: "Verificação de credencial | Pitaya" },
      { name: "description", content: "Verifique a situação de uma credencial Pitaya." },
      { property: "og:title", content: "Verificação de credencial | Pitaya" },
      { property: "og:description", content: "Verifique a situação de uma credencial Pitaya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function VerificationPage() {
  const { identifier } = Route.useParams();
  const { data } = useSuspenseQuery(verificationQueryOptions(identifier));
  const { t, language } = useKare();
  return renderHtml("VerificationPage", {
    Link: Link,
    Logo: Logo,
    conditional: data
      ? renderHtml("VerificationPage-2", {
          CheckCircle2: CheckCircle2,
          t: t,
          content: data.competencyName[language],
          score: data.score,
          content2: new Date(data.issuedAt).toLocaleDateString(
            language === "pt" ? "pt-BR" : "en-US",
          ),
          credentialIdentifier: data.credentialIdentifier,
        })
      : renderHtml("VerificationPage-3", { ShieldX: ShieldX, t: t }),
  });
}
