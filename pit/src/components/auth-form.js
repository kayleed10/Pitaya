import htmlTemplates from "@/templates/components/auth-form.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Globe2, Mail, ShieldCheck } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { ensureProfile, getBootstrap } from "@/lib/profile.functions";
import { Logo } from "./kare-brand";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
function GoogleLogo() {
  return renderHtml("GoogleLogo", {});
}
export function AuthForm({ mode }) {
  const { t, language, setLanguage } = useKare();
  const navigate = useNavigate();
  const ensure = useServerFn(ensureProfile);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const register = mode === "register";
  const afterSignIn = async () => {
    const bootstrap = await getBootstrap();
    await navigate({
      to: bootstrap.profile?.onboardingStep === "learning" ? "/inicio" : "/questionario",
    });
  };
  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    try {
      if (register) {
        const acceptedAt = new Date().toISOString();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              preferred_name: name,
              age_range: age,
              language: language === "pt" ? "pt-BR" : "en",
              privacy_accepted_at: acceptedAt,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        if (!data.session) {
          setConfirmed(true);
          return;
        }
        await ensure({
          data: {
            preferredName: name,
            ageRange: age || undefined,
            privacyAcceptedAt: acceptedAt,
            language: language === "pt" ? "pt-BR" : "en",
          },
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await ensure({
          data: {
            preferredName: email.split("@")[0] || t("Pessoa", "Learner"),
            privacyAcceptedAt: new Date().toISOString(),
            language: language === "pt" ? "pt-BR" : "en",
          },
        });
      }
      await afterSignIn();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : t(
              "Não foi possível continuar. Confira os dados e tente novamente.",
              "We could not continue. Check your details and try again.",
            ),
      );
    } finally {
      setBusy(false);
    }
  };
  const social = async (provider) => {
    setMessage("");
    if (register && !consent) {
      setMessage(
        t(
          "Leia e aceite o aviso de privacidade para continuar.",
          "Read and accept the privacy notice to continue.",
        ),
      );
      return;
    }
    if (register)
      sessionStorage.setItem(
        "kare-consent",
        JSON.stringify({
          preferredName: name || t("Pessoa Pitaya", "Pitaya learner"),
          ageRange: age,
          privacyAcceptedAt: new Date().toISOString(),
        }),
      );
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth/callback`,
    });
    if (result.error) {
      setMessage(result.error.message);
      setBusy(false);
    }
  };
  const reset = async () => {
    if (!email) {
      setMessage(
        t(
          "Informe seu e-mail para receber o link de redefinição.",
          "Enter your email to receive a reset link.",
        ),
      );
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setMessage(
      error
        ? error.message
        : t(
            "Enviamos um link de redefinição para seu e-mail.",
            "We sent a reset link to your email.",
          ),
    );
  };
  if (confirmed)
    return renderHtml("AuthForm", { AuthFrame: AuthFrame, Mail: Mail, t: t, Link: Link });
  return renderHtml("AuthForm-2", {
    AuthFrame: AuthFrame,
    Link: Link,
    ArrowLeft: ArrowLeft,
    t: t,
    conditional: register
      ? t("Semente — Descobrir", "Seed — Discover")
      : t("Que bom ver você", "Good to see you"),
    conditional2: register
      ? t("Crie sua conta", "Create your account")
      : t("Entre no Pitaya", "Sign in to Pitaya"),
    conditional3: register
      ? t(
          "Simples, seguro e sem pedir CPF ou endereço exato.",
          "Simple, secure, with no CPF or exact address.",
        )
      : t(
          "Seu jardim de aprendizagem está esperando por você.",
          "Your learning garden is waiting for you.",
        ),
    onSubmit: submit,
    conditional4:
      register &&
      renderHtml("AuthForm-3", {
        t: t,
        minLength: 2,
        value: name,
        onChange: (e) => setName(e.target.value),
        value2: age,
        onChange2: (e) => setAge(e.target.value),
      }),
    value: email,
    onChange: (e) => setEmail(e.target.value),
    minLength: 6,
    value2: password,
    onChange2: (e) => setPassword(e.target.value),
    autoComplete: register ? "new-password" : "current-password",
    conditional5:
      register &&
      renderHtml("AuthForm-4", {
        checked: consent,
        onChange: (e) => setConsent(e.target.checked),
        t: t,
      }),
    conditional6: message && renderHtml("AuthForm-5", { message: message }),
    disabled: busy,
    conditional7: busy
      ? t("Aguarde…", "Please wait…")
      : register
        ? t("Criar minha conta", "Create my account")
        : t("Entrar", "Sign in"),
    conditional8: !register && renderHtml("AuthForm-6", { onClick: reset, t: t }),
    disabled2: busy,
    onClick: () => social("google"),
    GoogleLogo: GoogleLogo,
    disabled3: busy,
    onClick2: () => social("lovable"),
    LovableMark: LovableMark,
    conditional9: register
      ? t("Já tem conta?", "Already have an account?")
      : t("Ainda não tem conta?", "New to Pitaya?"),
    Link2: Link,
    to: register ? "/entrar" : "/cadastro",
    conditional10: register ? t("Entrar", "Sign in") : t("Criar conta", "Create account"),
    ShieldCheck: ShieldCheck,
  });
}
function AuthFrame({ children }) {
  const { t, language, setLanguage } = useKare();
  return renderHtml("AuthFrame", {
    Link: Link,
    Logo: Logo,
    onClick: () => setLanguage(language === "pt" ? "en" : "pt"),
    t: t,
    Globe2: Globe2,
    conditional: language === "pt" ? "EN" : "PT",
    children: children,
  });
}
