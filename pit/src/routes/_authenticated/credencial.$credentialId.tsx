import htmlTemplates from "@/templates/routes/_authenticated/credencial.$credentialId.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute } from "@tanstack/react-router";
import { CredentialPage } from "@/components/credential-page";
import { bootstrapQueryOptions } from "@/lib/kare.queries";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/_authenticated/credencial/$credentialId")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bootstrapQueryOptions()),
  component: CredentialRoute,
  head: () => ({
    meta: [
      { title: "Credencial | Pitaya" },
      { name: "description", content: "Credencial Pitaya de conhecimento digital profissional." },
      { property: "og:title", content: "Credencial | Pitaya" },
      {
        property: "og:description",
        content: "Credencial Pitaya de conhecimento digital profissional.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function CredentialRoute() {
  const { credentialId } = Route.useParams();
  return renderHtml("CredentialRoute", {
    CredentialPage: CredentialPage,
    credentialId: credentialId,
  });
}
