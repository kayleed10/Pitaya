import htmlTemplates from "@/templates/components/credential-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import QRCode from "qrcode";
import { Award, Check, Printer, ShieldCheck } from "lucide-react";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { getCompetency } from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
import { PitayaMark } from "./kare-brand";
const renderHtml = createHtmlViews(htmlTemplates);
export function CredentialPage({ credentialId }) {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language } = useKare();
  const credential = data.credentials.find((item) => item.id === credentialId);
  const [qr, setQr] = useState("");
  useEffect(() => {
    if (!credential) return;
    const url = `${window.location.origin}/verificar/${credential.credentialIdentifier}`;
    void QRCode.toDataURL(url, {
      width: 180,
      margin: 1,
      color: { dark: "#6B1F45", light: "#FFF7F9" },
    }).then(setQr);
  }, [credential]);
  if (!credential) return renderHtml("CredentialPage", { t: t, Link: Link });
  const competency = getCompetency(credential.competencyId);
  return renderHtml("CredentialPage-2", {
    PageHeader: PageHeader,
    t: t,
    PitayaMark: PitayaMark,
    Award: Award,
    content: competency?.name[language],
    score: credential.score,
    content2: new Date(credential.issuedAt).toLocaleDateString(
      language === "pt" ? "pt-BR" : "en-US",
    ),
    curriculumVersion: competency?.curriculumVersion,
    Check: Check,
    conditional:
      credential.verificationStatus === "valid"
        ? t("Válida", "Valid")
        : credential.verificationStatus,
    conditional2: qr && renderHtml("CredentialPage-3", { src: qr, t: t }),
    credentialIdentifier: credential.credentialIdentifier,
    onClick: () => window.print(),
    Printer: Printer,
    Link: Link,
    params: { identifier: credential.credentialIdentifier },
    ShieldCheck: ShieldCheck,
  });
}
