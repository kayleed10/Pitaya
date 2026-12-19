import htmlTemplates from "@/templates/components/profile-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { Check, MessageSquareWarning, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { deleteOwnAccount, submitFeedback, updateAccessibility } from "@/lib/profile.functions";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
const renderHtml = createHtmlViews(htmlTemplates);
export function ProfilePage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const kare = useKare();
  const { t } = kare;
  const [name, setName] = useState(data.profile?.preferredName ?? "");
  const [age, setAge] = useState(data.profile?.ageRange ?? "");
  const [feedback, setFeedback] = useState("");
  const [saved, setSaved] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const update = useServerFn(updateAccessibility);
  const sendFeedback = useServerFn(submitFeedback);
  const deleteAccount = useServerFn(deleteOwnAccount);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: update,
    onSuccess: () => {
      setSaved(true);
      queryClient.invalidateQueries({ queryKey: ["kare-bootstrap"] });
    },
  });
  const feedbackMutation = useMutation({
    mutationFn: sendFeedback,
    onSuccess: () => {
      setFeedback("");
      setFeedbackSent(true);
    },
  });
  const save = (event) => {
    event.preventDefault();
    setSaved(false);
    mutation.mutate({
      data: {
        preferredName: name,
        ageRange: age || null,
        language: kare.language === "pt" ? "pt-BR" : "en",
        lowBandwidth: kare.lowBandwidth,
        accessibility: {
          fontScale: kare.fontScale,
          highContrast: kare.highContrast,
          reducedMotion: kare.reducedMotion,
          narrationRate: kare.narrationRate,
        },
      },
    });
  };
  const remove = async () => {
    if (
      !window.confirm(
        t(
          "Excluir sua conta apaga permanentemente seu perfil, respostas, progresso e credenciais. Deseja continuar?",
          "Deleting your account permanently removes your profile, answers, progress and credentials. Continue?",
        ),
      )
    )
      return;
    await deleteAccount();
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/", replace: true });
  };
  return renderHtml("ProfilePage", {
    PageHeader: PageHeader,
    t: t,
    onSubmit: save,
    minLength: 2,
    value: name,
    onChange: (event) => setName(event.target.value),
    value2: age,
    onChange2: (event) => setAge(event.target.value),
    items: [
      {
        key: "contrast",
        label: t("Alto contraste", "High contrast"),
        checked: kare.highContrast,
        change: (checked) => kare.updatePreferences({ highContrast: checked }),
      },
      {
        key: "motion",
        label: t("Reduzir animações e movimento", "Reduce animations and motion"),
        checked: kare.reducedMotion,
        change: (checked) => kare.updatePreferences({ reducedMotion: checked }),
      },
      {
        key: "bandwidth",
        label: t("Modo de internet limitada", "Low-bandwidth mode"),
        checked: kare.lowBandwidth,
        change: (checked) => kare.updatePreferences({ lowBandwidth: checked }),
      },
    ].map((item) =>
      renderHtml("ProfilePage-2", {
        key: item.key,
        checked: item.checked,
        onChange: (event) => item.change(event.target.checked),
        label: item.label,
      }),
    ),
    value3: kare.fontScale,
    onChange3: (event) => kare.updatePreferences({ fontScale: Number(event.target.value) }),
    value4: 1,
    value5: 1.125,
    value6: 1.25,
    value7: kare.narrationRate,
    onChange4: (event) => kare.updatePreferences({ narrationRate: Number(event.target.value) }),
    value8: 0.75,
    value9: 1,
    value10: 1.2,
    value11: kare.language,
    onChange5: (event) => kare.setLanguage(event.target.value === "pt" ? "pt" : "en"),
    disabled: mutation.isPending || name.trim().length < 2,
    conditional: mutation.isPending
      ? t("Salvando…", "Saving…")
      : t("Salvar preferências", "Save preferences"),
    conditional2: saved && renderHtml("ProfilePage-3", { Check: Check, t: t }),
    conditional3: mutation.isError && renderHtml("ProfilePage-4", { t: t }),
    MessageSquareWarning: MessageSquareWarning,
    onSubmit2: (event) => {
      event.preventDefault();
      setFeedbackSent(false);
      feedbackMutation.mutate({
        data: { pageContext: window.location.pathname, message: feedback },
      });
    },
    minLength2: 3,
    maxLength: 1500,
    value12: feedback,
    onChange6: (event) => setFeedback(event.target.value),
    disabled2: feedbackMutation.isPending,
    conditional4: feedbackSent && renderHtml("ProfilePage-5", { t: t }),
    onClick: remove,
    Trash2: Trash2,
  });
}
