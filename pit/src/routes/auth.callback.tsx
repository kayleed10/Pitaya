import type { ChangeEvent } from "react";
import htmlTemplates from "@/templates/routes/auth.callback.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Globe2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ensureProfile, getBootstrap } from "@/lib/profile.functions";
import { Logo } from "@/components/kare-brand";
import { useKare } from "@/components/kare-provider";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/auth/callback")({
  component: AuthCallback,
  head: () => ({
    meta: [
      { title: "Confirmando conta | Pitaya" },
      { name: "description", content: "Confirmação segura da sua conta Pitaya." },
      { property: "og:title", content: "Confirmando conta | Pitaya" },
      { property: "og:description", content: "Confirmação segura da sua conta Pitaya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function AuthCallback() {
  const { t, language, setLanguage } = useKare();
  const [error, setError] = useState("");
  const [needsConsent, setNeedsConsent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [name, setName] = useState(t("Pessoa Pitaya", "Pitaya learner"));
  const [ageRange, setAgeRange] = useState("");
  const [busy, setBusy] = useState(false);
  const ensure = useServerFn(ensureProfile);
  const navigate = useNavigate();
  const finish = async (preferredName: string, age: string, acceptedAt: string) => {
    setBusy(true);
    try {
      await ensure({
        data: {
          preferredName,
          ageRange: age || undefined,
          privacyAcceptedAt: acceptedAt,
          language: language === "pt" ? "pt-BR" : "en",
        },
      });
      const bootstrap = await getBootstrap();
      sessionStorage.removeItem("kare-consent");
      await navigate({
        to: bootstrap.profile?.onboardingStep === "learning" ? "/inicio" : "/questionario",
      });
    } catch {
      setError(
        t("Não foi possível concluir. Tente novamente.", "We could not finish. Please try again."),
      );
      setBusy(false);
    }
  };
  useEffect(() => {
    const run = async () => {
      const { data, error: authError } = await supabase.auth.getUser();
      if (authError || !data.user) {
        setError(
          t(
            "Não encontramos uma sessão confirmada. Abra o link do e-mail novamente ou entre na sua conta.",
            "We could not find a confirmed session. Open the email link again or sign in.",
          ),
        );
        return;
      }
      const metadata = data.user.user_metadata as Record<string, unknown>;
      const stored = sessionStorage.getItem("kare-consent");
      let saved: { preferredName?: string; ageRange?: string; privacyAcceptedAt?: string } = {};
      try {
        if (stored) saved = JSON.parse(stored) as typeof saved;
      } catch {
        /* request consent again */
      }
      const acceptedAt =
        typeof metadata["privacy_accepted_at"] === "string"
          ? metadata["privacy_accepted_at"]
          : saved.privacyAcceptedAt;
      const preferredName =
        typeof metadata["preferred_name"] === "string"
          ? metadata["preferred_name"]
          : (saved.preferredName ??
            data.user.email?.split("@")[0] ??
            t("Pessoa Pitaya", "Pitaya learner"));
      const age =
        typeof metadata["age_range"] === "string" ? metadata["age_range"] : (saved.ageRange ?? "");
      setName(preferredName);
      setAgeRange(age);
      if (!acceptedAt) {
        setNeedsConsent(true);
        return;
      }
      await finish(preferredName, age, acceptedAt);
    };
    void run();
  }, []);
  return renderHtml("AuthCallback", {
    onClick: () => setLanguage(language === "pt" ? "en" : "pt"),
    t: t,
    Globe2: Globe2,
    conditional: language === "pt" ? "EN" : "PT",
    Logo: Logo,
    conditional2: error
      ? renderHtml("AuthCallback-2", { t: t, error: error, Link: Link })
      : needsConsent
        ? renderHtml("AuthCallback-3", {
            t: t,
            value: name,
            onChange: (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value),
            checked: consent,
            onChange2: (event: ChangeEvent<HTMLInputElement>) => setConsent(event.target.checked),
            disabled: !consent || busy || name.trim().length < 2,
            onClick: () => finish(name.trim(), ageRange, new Date().toISOString()),
            conditional: busy
              ? t("Salvando…", "Saving…")
              : t("Confirmar e continuar", "Confirm and continue"),
          })
        : renderHtml("AuthCallback-4", { t: t }),
  });
}
