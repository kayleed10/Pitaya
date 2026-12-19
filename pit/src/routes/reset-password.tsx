import type { ChangeEvent } from "react";
import htmlTemplates from "@/templates/routes/reset-password.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Globe2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/kare-brand";
import { useKare } from "@/components/kare-provider";

const renderHtml = createHtmlViews(htmlTemplates);

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
  head: () => ({
    meta: [
      { title: "Redefinir senha | Pitaya" },
      { name: "description", content: "Defina uma nova senha para sua conta Pitaya." },
      { property: "og:title", content: "Redefinir senha | Pitaya" },
      { property: "og:description", content: "Defina uma nova senha para sua conta Pitaya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function ResetPasswordPage() {
  const { t, language, setLanguage } = useKare();
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    setValid(window.location.hash.includes("type=recovery"));
  }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage(error.message);
    else {
      setMessage(
        t("Senha atualizada. Você já pode entrar.", "Password updated. You can now sign in."),
      );
      await supabase.auth.signOut();
      await navigate({ to: "/entrar" });
    }
  };
  return renderHtml("ResetPasswordPage", {
    onClick: () => setLanguage(language === "pt" ? "en" : "pt"),
    t: t,
    Globe2: Globe2,
    conditional: language === "pt" ? "EN" : "PT",
    Logo: Logo,
    conditional2: valid
      ? renderHtml("ResetPasswordPage-2", {
          onSubmit: submit,
          t: t,
          minLength: 6,
          value: password,
          onChange: (event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value),
          disabled: busy,
          conditional: busy
            ? t("Salvando…", "Saving…")
            : t("Salvar nova senha", "Save new password"),
        })
      : renderHtml("ResetPasswordPage-3", { t: t }),
    conditional3: message && renderHtml("ResetPasswordPage-4", { message: message }),
    Link: Link,
  });
}
