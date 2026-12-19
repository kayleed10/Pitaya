import htmlTemplates from "@/templates/components/kare-provider.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "@tanstack/react-router";
const renderHtml = createHtmlViews(htmlTemplates);
const routeMetadata = {
  "/": {
    pt: [
      "Pitaya — Experiência que abre portas",
      "Aprendizagem digital personalizada que reconhece a experiência de profissionais maduros.",
    ],
    en: [
      "Pitaya — Experience that opens doors",
      "Personalized digital learning that recognizes experienced professionals’ knowledge.",
    ],
  },
  "/recursos": {
    pt: [
      "Recursos na comunidade | Pitaya",
      "Recursos públicos de aprendizagem digital e emprego em São Paulo.",
    ],
    en: [
      "Community resources | Pitaya",
      "Public digital learning and employment resources in São Paulo.",
    ],
  },
  "/entrar": {
    pt: ["Entrar | Pitaya", "Acesse seu jardim de aprendizagem Pitaya."],
    en: ["Sign in | Pitaya", "Access your Pitaya learning garden."],
  },
  "/cadastro": {
    pt: ["Criar conta | Pitaya", "Comece sua jornada de aprendizagem digital com Pitaya."],
    en: ["Create account | Pitaya", "Start your digital learning journey with Pitaya."],
  },
  "/demo": {
    pt: [
      "Demonstração | Pitaya",
      "Explore o perfil de demonstração de Marlene e sua trilha personalizada sem dados pessoais.",
    ],
    en: [
      "Demo | Pitaya",
      "Explore Marlene’s demo profile and personalized pathway without personal data.",
    ],
  },
  "/reset-password": {
    pt: ["Redefinir senha | Pitaya", "Defina uma nova senha para sua conta Pitaya."],
    en: ["Reset password | Pitaya", "Set a new password for your Pitaya account."],
  },
  "/auth/callback": {
    pt: ["Confirmando conta | Pitaya", "Confirmação segura da sua conta Pitaya."],
    en: ["Confirming account | Pitaya", "Secure confirmation of your Pitaya account."],
  },
  "/inicio": {
    pt: ["Início | Pitaya", "Seu jardim de aprendizagem digital profissional."],
    en: ["Home | Pitaya", "Your digital workplace learning garden."],
  },
  "/questionario": {
    pt: ["Questionário | Pitaya", "Conte seus objetivos para personalizar sua aprendizagem."],
    en: ["Questionnaire | Pitaya", "Share your goals to personalize your learning."],
  },
  "/triagem": {
    pt: ["Familiaridade digital | Pitaya", "Reconheça suas ferramentas e conhecimentos atuais."],
    en: ["Digital familiarity | Pitaya", "Recognize your current tools and knowledge."],
  },
  "/diagnostico": {
    pt: [
      "Diagnóstico | Pitaya",
      "Descubra conhecimentos digitais com perguntas visuais e situações de trabalho.",
    ],
    en: [
      "Diagnostic | Pitaya",
      "Discover digital knowledge through visual questions and workplace scenarios.",
    ],
  },
  "/resultados": {
    pt: ["Suas raízes | Pitaya", "Veja seus pontos fortes e oportunidades de aprendizagem."],
    en: ["Your roots | Pitaya", "See your strengths and learning opportunities."],
  },
  "/trilha": {
    pt: ["Minha trilha | Pitaya", "Uma trilha de aprendizagem baseada na sua experiência."],
    en: ["My pathway | Pitaya", "A learning pathway based on your experience."],
  },
  "/aprender": {
    pt: ["Aprender | Pitaya", "Lições digitais personalizadas para o trabalho."],
    en: ["Learn | Pitaya", "Personalized digital lessons for work."],
  },
  "/aprender/": {
    pt: ["Lição | Pitaya", "Lição interativa com demonstração e prática visual."],
    en: ["Lesson | Pitaya", "Interactive lesson with demonstration and visual practice."],
  },
  "/avaliacao/": {
    pt: [
      "Avaliação independente | Pitaya",
      "Demonstre conhecimento em uma avaliação independente.",
    ],
    en: ["Independent assessment | Pitaya", "Demonstrate knowledge in an independent assessment."],
  },
  "/conclusao": {
    pt: ["Lição concluída | Pitaya", "Celebre mais uma etapa da sua aprendizagem."],
    en: ["Lesson complete | Pitaya", "Celebrate another step in your learning."],
  },
  "/jardim": {
    pt: ["Meu Jardim | Pitaya", "Veja suas competências digitais florescerem."],
    en: ["My Garden | Pitaya", "Watch your digital competencies bloom."],
  },
  "/passaporte": {
    pt: ["Passaporte Digital | Pitaya", "Suas microcredenciais Pitaya de conhecimento digital."],
    en: ["Digital Passport | Pitaya", "Your Pitaya digital knowledge microcredentials."],
  },
  "/credencial/": {
    pt: ["Credencial | Pitaya", "Credencial Pitaya de conhecimento digital profissional."],
    en: ["Credential | Pitaya", "Pitaya digital workplace knowledge credential."],
  },
  "/verificar/": {
    pt: ["Verificação de credencial | Pitaya", "Verifique a situação de uma credencial Pitaya."],
    en: ["Credential verification | Pitaya", "Verify the status of a Pitaya credential."],
  },
  "/oportunidades": {
    pt: [
      "Oportunidades | Pitaya",
      "Compare competências com exemplos de vagas e encontre buscas externas.",
    ],
    en: [
      "Opportunities | Pitaya",
      "Compare competencies with job examples and find external searches.",
    ],
  },
  "/oportunidades/": {
    pt: ["Detalhes da oportunidade | Pitaya", "Compare um exemplo de vaga com suas competências."],
    en: ["Opportunity details | Pitaya", "Compare a job example with your competencies."],
  },
  "/vagas-salvas": {
    pt: ["Vagas salvas | Pitaya", "Retome seus exemplos de vagas salvos."],
    en: ["Saved jobs | Pitaya", "Return to your saved job examples."],
  },
  "/perfil": {
    pt: [
      "Perfil e acessibilidade | Pitaya",
      "Gerencie seus dados essenciais e preferências de acessibilidade.",
    ],
    en: [
      "Profile and accessibility | Pitaya",
      "Manage your essential details and accessibility preferences.",
    ],
  },
};
const defaults = {
  fontScale: 1,
  highContrast: false,
  reducedMotion: false,
  lowBandwidth: false,
  narrationRate: 1,
};
const KareContext = createContext(null);
export function KareProvider({ children }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [language, setLanguage] = useState("pt");
  const [preferences, setPreferences] = useState(defaults);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("kare-ui-preferences");
      if (saved) {
        const parsed = JSON.parse(saved);
        const { language: savedLanguage, ...savedPreferences } = parsed;
        setPreferences({ ...defaults, ...savedPreferences });
        if (savedLanguage === "en") setLanguage("en");
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPreferences((current) => ({ ...current, reducedMotion: true }));
      }
    } catch {
      /* A blocked store should not block learning. */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
    document.documentElement.style.fontSize = `${preferences.fontScale * 100}%`;
    document.documentElement.classList.toggle("high-contrast", preferences.highContrast);
    document.documentElement.classList.toggle("reduced-motion", preferences.reducedMotion);
    if (loaded) {
      try {
        localStorage.setItem("kare-ui-preferences", JSON.stringify({ ...preferences, language }));
      } catch {
        /* no-op */
      }
    }
  }, [language, preferences, loaded]);
  useEffect(() => {
    const dynamicRoute = [
      "/aprender/",
      "/avaliacao/",
      "/credencial/",
      "/verificar/",
      "/oportunidades/",
    ].find((prefix) => pathname.startsWith(prefix));
    const metadata = routeMetadata[dynamicRoute ?? pathname] ?? routeMetadata["/"];
    const [title, description] = metadata[language];
    const applyMetadata = () => {
      if (document.title !== title) document.title = title;
      const descriptionTag = document.querySelector('meta[name="description"]');
      if (descriptionTag?.getAttribute("content") !== description)
        descriptionTag?.setAttribute("content", description);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle?.getAttribute("content") !== title) ogTitle?.setAttribute("content", title);
      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription?.getAttribute("content") !== description)
        ogDescription?.setAttribute("content", description);
    };
    applyMetadata();
    const observer = new MutationObserver(applyMetadata);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [language, pathname]);
  const updatePreferences = useCallback((patch) => {
    setPreferences((current) => ({ ...current, ...patch }));
  }, []);
  const t = useCallback((pt, en) => (language === "pt" ? pt : en), [language]);
  const value = useMemo(
    () => ({ ...preferences, language, setLanguage, updatePreferences, t }),
    [language, preferences, updatePreferences, t],
  );
  return renderHtml("KareProvider", {
    KareContext_Provider: KareContext.Provider,
    value: value,
    children: children,
  });
}
export function useKare() {
  const value = useContext(KareContext);
  if (!value) throw new Error("useKare must be used inside KareProvider");
  return value;
}
