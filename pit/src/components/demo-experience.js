import htmlTemplates from "@/templates/components/demo-experience.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  BriefcaseBusiness,
  Check,
  Clock3,
  Flower2,
  Home,
  MessageCircle,
  Plus,
  RotateCcw,
  UserRound,
} from "lucide-react";
import {
  demoJobs,
  demoProfiles,
  diagnosticQuestions,
  getBlueprint,
  jobForLanguage,
  questionnaireQuestions,
  questionsForCompetency,
} from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { BotanicalCorner, Logo, PitayaMark } from "./kare-brand";
import { LiaIllustration } from "./lia-illustration";
import { LifecycleProgress } from "./lifecycle-progress";
import { PlantIllustration } from "./plant-illustration";
import { VisualQuestion } from "./visual-question";
import { CompanionPanel } from "./companion-panel";
import { QuizInstructions } from "./quiz-instructions";
import { WorkplaceAssignment } from "./workplace-assignment";
import { WorkProductInput } from "./work-product-input";
import { parseWorkValue } from "@/lib/workplace-lessons";
import { gardenAreas, gardenAreaProgress } from "@/lib/garden-areas";
const renderHtml = createHtmlViews(htmlTemplates);
const demoAnswers = {
  "XLS-03-W001": "B",
  "XLS-03-W002": "C",
  "XLS-03-W003": "A",
  "XLS-03-W004": "B",
  "XLS-03-W005": "C",
  "XLS-05-W001": "A",
  "XLS-05-W002": "B",
  "XLS-05-W003": "C",
  "XLS-05-W004": "A",
  "EML-03-Q001": "B",
  "EML-03-Q002": "A",
  "EML-03-Q003": "A",
  "EML-03-Q004": "A",
  "EML-03-Q005": "A",
  "XLS-03-Q001": "A",
  "XLS-03-Q002": "A",
  "XLS-03-Q003": "A",
  "XLS-03-Q004": "A",
  "XLS-03-Q005": "A",
  "XLS-05-Q001": "A",
  "XLS-05-Q002": "A",
  "JOB-04-Q001": "A",
  "JOB-04-Q002": "A",
  "DOC-05-Q001": "A",
  "DOC-05-Q002": "A",
  "WPP-03-Q002": "A",
  "SEC-01-Q001": "A",
  "WPP-03-Q001": "A",
};
const demoWorkValues = {
  "XLS-03-W002": 750,
  "XLS-03-W003": 787.5,
  "XLS-03-W004": 212.5,
  "XLS-05-W002": 750,
  "XLS-05-W003": 2,
};
const nav = [
  { id: "home", pt: "Início", en: "Home", icon: Home },
  { id: "learn", pt: "Aprender", en: "Learn", icon: BookOpen },
  { id: "garden", pt: "Meu Jardim", en: "My Garden", icon: Flower2 },
  { id: "jobs", pt: "Oportunidades", en: "Opportunities", icon: BriefcaseBusiness },
  { id: "profile", pt: "Perfil", en: "Profile", icon: UserRound },
];
export function DemoExperience() {
  const { t, language, setLanguage, fontScale, updatePreferences } = useKare();
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState("home");
  const [lessonId, setLessonId] = useState("");
  const [completed, setCompleted] = useState([]);
  const [companion, setCompanion] = useState(false);
  useEffect(() => {
    if (!profile) return;
    try {
      localStorage.setItem("kare-demo-state", JSON.stringify({ profileId: profile.id, completed }));
    } catch {
      /* no-op */
    }
  }, [profile, completed]);
  const choose = (item) => {
    setProfile(item);
    setCompleted([]);
    setView("questionnaire");
  };
  const openLesson = (id) => {
    setLessonId(id);
    setView("lesson");
  };
  const reset = () => {
    localStorage.removeItem("kare-demo-state");
    setProfile(null);
    setCompleted([]);
    setView("home");
  };
  if (!profile)
    return renderHtml("DemoExperience", {
      DemoProfileChooser: DemoProfileChooser,
      onChoose: choose,
    });
  const stage =
    view === "questionnaire"
      ? 0
      : view === "diagnostic"
        ? 1
        : completed.length > 1
          ? 3
          : profile.stage;
  return renderHtml("DemoExperience-2", {
    t: t,
    onClick: () => setView("home"),
    Logo: Logo,
    name: profile.name,
    conditional: language === "pt" ? profile.role : profile.roleEn,
    items: nav.map((item) =>
      renderHtml("DemoExperience-3", {
        key: item.id,
        onClick: () => setView(item.id),
        className: `flex min-h-13 w-full items-center gap-3 rounded-2xl px-4 text-left font-semibold ${view === item.id ? "bg-secondary text-primary" : "hover:bg-muted"}`,
        item_icon: item.icon,
        content: t(item.pt, item.en),
      }),
    ),
    Link: Link,
    ArrowLeft: ArrowLeft,
    onClick2: () => setView("home"),
    Logo2: Logo,
    onClick3: () => updatePreferences({ fontScale: fontScale >= 1.25 ? 1 : fontScale + 0.125 }),
    Plus: Plus,
    onClick4: () => setLanguage(language === "pt" ? "en" : "pt"),
    conditional2: language === "pt" ? "EN" : "PT",
    conditional3:
      view === "questionnaire" &&
      renderHtml("DemoExperience-4", {
        DemoQuestionnaire: DemoQuestionnaire,
        onContinue: () => setView("diagnostic"),
      }),
    conditional4:
      view === "home" &&
      renderHtml("DemoExperience-5", {
        DemoHome: DemoHome,
        profile: profile,
        stage: stage,
        completed: completed,
        onNavigate: setView,
        onLesson: openLesson,
      }),
    conditional5:
      view === "learn" &&
      renderHtml("DemoExperience-6", {
        DemoLearn: DemoLearn,
        profile: profile,
        completed: completed,
        onLesson: openLesson,
        onDiagnostic: () => setView("diagnostic"),
      }),
    conditional6:
      view === "garden" &&
      renderHtml("DemoExperience-7", { DemoGarden: DemoGarden, completed: completed }),
    conditional7: view === "jobs" && renderHtml("DemoExperience-8", { DemoJobs: DemoJobs }),
    conditional8:
      view === "profile" &&
      renderHtml("DemoExperience-9", {
        DemoProfile: DemoProfile,
        profile: profile,
        onReset: reset,
      }),
    conditional9:
      view === "lesson" &&
      renderHtml("DemoExperience-10", {
        DemoLesson: DemoLesson,
        key: lessonId,
        lessonId: lessonId,
        onComplete: () => {
          setCompleted((current) =>
            current.includes(lessonId) ? current : [...current, lessonId],
          );
          setView("complete");
        },
        onBack: () => setView("learn"),
      }),
    conditional10:
      view === "complete" &&
      renderHtml("DemoExperience-11", {
        DemoComplete: DemoComplete,
        lessonId: lessonId,
        onNext: () => setView("learn"),
        onAssessment: () => setView("assessment"),
      }),
    conditional11:
      view === "diagnostic" &&
      renderHtml("DemoExperience-12", {
        DemoDiagnostic: DemoDiagnostic,
        profile: profile,
        onDone: () => setView("home"),
      }),
    conditional12:
      view === "assessment" &&
      renderHtml("DemoExperience-13", {
        DemoAssessment: DemoAssessment,
        lessonId: lessonId,
        onDone: () => setView("passport"),
        onRetry: () => setView("assessment"),
      }),
    conditional13:
      view === "passport" &&
      renderHtml("DemoExperience-14", {
        DemoPassport: DemoPassport,
        onHome: () => setView("home"),
      }),
    items2: nav.map((item) =>
      renderHtml("DemoExperience-15", {
        key: item.id,
        onClick: () => setView(item.id),
        className: `flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-1 px-1 text-[11px] font-bold ${view === item.id ? "text-pitaya" : ""}`,
        item_icon: item.icon,
        content: t(item.pt, item.en),
      }),
    ),
    onClick5: () => setCompanion(true),
    MessageCircle: MessageCircle,
    conditional14:
      companion &&
      renderHtml("DemoExperience-16", {
        CompanionPanel: CompanionPanel,
        pageContext: `Demonstração: ${view}`,
        onClose: () => setCompanion(false),
      }),
  });
}
function DemoProfileChooser({ onChoose }) {
  const { t, language, setLanguage } = useKare();
  return renderHtml("DemoProfileChooser", {
    BotanicalCorner: BotanicalCorner,
    Link: Link,
    Logo: Logo,
    onClick: () => setLanguage(language === "pt" ? "en" : "pt"),
    conditional: language === "pt" ? "EN" : "PT",
    Link2: Link,
    t: t,
    items: demoProfiles.map((profile) =>
      renderHtml("DemoProfileChooser-2", {
        key: profile.id,
        LiaIllustration: LiaIllustration,
        conditional: language === "pt" ? profile.pathway : profile.pathwayEn,
        name: profile.name,
        conditional2: language === "pt" ? profile.role : profile.roleEn,
        conditional3: language === "pt" ? profile.description : profile.descriptionEn,
        t: t,
        content: profile.lessonIds
          .map((id) => getBlueprint(id)?.title[language])
          .filter(Boolean)
          .join(" · "),
        onSubmit: (event) => {
          event.preventDefault();
          onChoose(profile);
        },
        value: profile.name,
        ArrowRight: ArrowRight,
      }),
    ),
  });
}
const marleneAnswers = {
  q1: ["return"],
  q2: ["unemployed"],
  q3: ["one-month"],
  q4: ["admin", "finance"],
  q5: ["finance-assistant"],
  q6: ["email", "excel"],
  q7: ["excel"],
  q8: ["phone", "laptop"],
  q9: ["wifi"],
  q10: ["15"],
  q11: ["combined"],
  q12: ["stable", "predictable"],
  q13: ["perus"],
  q14: ["later"],
};
function DemoQuestionnaire({ onContinue }) {
  const { t, language } = useKare();
  return renderHtml("DemoQuestionnaire", {
    t: t,
    LifecycleProgress: LifecycleProgress,
    current: 0,
    key: language,
    items: questionnaireQuestions.map((question) =>
      renderHtml("DemoQuestionnaire-2", {
        key: question.id,
        content: t(question.title.pt, question.title.en),
        content2: question.options
          .filter((option) => marleneAnswers[question.id]?.includes(option.id))
          .map((option) => t(option.label.pt, option.label.en))
          .join(" · "),
      }),
    ),
    onClick: onContinue,
    ArrowRight: ArrowRight,
  });
}
function DemoHome({ profile, stage, completed, onNavigate, onLesson }) {
  const { t, language } = useKare();
  const next = profile.lessonIds.find((id) => !completed.includes(id)) ?? profile.lessonIds[0];
  const blueprint = getBlueprint(next);
  return renderHtml("DemoHome", {
    t: t,
    name: profile.name,
    LifecycleProgress: LifecycleProgress,
    current: stage,
    conditional: language === "pt" ? profile.pathway : profile.pathwayEn,
    content: blueprint.title[language],
    content2: blueprint.summary[language],
    Clock3: Clock3,
    duration: blueprint.duration,
    onClick: () => onLesson(next),
    conditional2: completed.length
      ? t("Continuar aprendendo", "Continue learning")
      : t("Começar primeira lição", "Start first lesson"),
    ArrowRight: ArrowRight,
    LiaIllustration: LiaIllustration,
    onClick2: () => onNavigate("learn"),
    BookOpen: BookOpen,
    length: profile.lessonIds.length,
    onClick3: () => onNavigate("garden"),
    Flower2: Flower2,
    length2: completed.length,
    onClick4: () => onNavigate("jobs"),
    BriefcaseBusiness: BriefcaseBusiness,
  });
}
function DemoLearn({ profile, completed, onLesson, onDiagnostic }) {
  const { t, language } = useKare();
  return renderHtml("DemoLearn", {
    t: t,
    onClick: onDiagnostic,
    items: profile.lessonIds.map((id) => {
      const lesson = getBlueprint(id);
      const done = completed.includes(id);
      return renderHtml("DemoLearn-2", {
        key: id,
        duration: lesson.duration,
        t: t,
        conditional: done && renderHtml("DemoLearn-3", { Check: Check, t: t }),
        content: lesson.title[language],
        content2: lesson.summary[language],
        onClick: () => onLesson(id),
        conditional2: done ? t("Revisar", "Review") : t("Abrir lição", "Open lesson"),
        ArrowRight: ArrowRight,
      });
    }),
  });
}
function DemoGarden({ completed }) {
  const { t, language } = useKare();
  const completedIds = completed.map((id) => getBlueprint(id)?.competencyId).filter((id) => !!id);
  return renderHtml("DemoGarden", {
    t: t,
    items: gardenAreas.map((area) => {
      const { stage } = gardenAreaProgress(area, [], [], completedIds);
      return renderHtml("DemoGarden-2", {
        key: area.id,
        PlantIllustration: PlantIllustration,
        stage: stage,
        label: area.name[language],
        content: area.name[language],
      });
    }),
  });
}
function DemoJobs() {
  const { t, language } = useKare();
  return renderHtml("DemoJobs", {
    t: t,
    items: demoJobs.map((original) => {
      const job = jobForLanguage(original, language);
      return renderHtml("DemoJobs-2", {
        key: job.id,
        t: t,
        title: job.title,
        company: job.company,
        location: job.location,
        content: job.matchedCompetencies.join(" · "),
        content2: job.developmentSkills.join(" · "),
        href: job.applicationUrl,
        ArrowRight: ArrowRight,
      });
    }),
  });
}
function DemoProfile({ profile, onReset }) {
  const kare = useKare();
  const { t, language } = kare;
  return renderHtml("DemoProfile", {
    t: t,
    name: profile.name,
    conditional: language === "pt" ? profile.description : profile.descriptionEn,
    checked: kare.highContrast,
    onChange: (e) => kare.updatePreferences({ highContrast: e.target.checked }),
    checked2: kare.reducedMotion,
    onChange2: (e) => kare.updatePreferences({ reducedMotion: e.target.checked }),
    checked3: kare.lowBandwidth,
    onChange3: (e) => kare.updatePreferences({ lowBandwidth: e.target.checked }),
    onClick: onReset,
    RotateCcw: RotateCcw,
  });
}
function DemoLesson({ lessonId, onComplete, onBack }) {
  const { t, language } = useKare();
  const lesson = getBlueprint(lessonId);
  const questions = questionsForCompetency(lesson.competencyId);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [checked, setChecked] = useState(false);
  const [workValue, setWorkValue] = useState("");
  const question = questions[index];
  const expected = question ? demoWorkValues[question.id] : undefined;
  const parsed = parseWorkValue(workValue);
  const answerCorrect =
    !!question &&
    selected === demoAnswers[question.id] &&
    (expected === undefined || (parsed !== undefined && Math.abs(parsed - expected) < 0.005));
  const next = () => {
    if (!checked) {
      setChecked(true);
      return;
    }
    if (index < questions.length - 1) {
      setIndex((value) => value + 1);
      setSelected("");
      setChecked(false);
      setWorkValue("");
    } else onComplete();
  };
  return renderHtml("DemoLesson", {
    onClick: onBack,
    ArrowLeft: ArrowLeft,
    t: t,
    content: lesson.title[language],
    content2: lesson.summary[language],
    WorkplaceAssignment: WorkplaceAssignment,
    competencyId: lesson.competencyId,
    conditional: index + 1,
    length: questions.length,
    conditional2:
      question &&
      renderHtml("DemoLesson-2", {
        VisualQuestion: VisualQuestion,
        question: question,
        selected: selected,
        onSelect: (value) => {
          if (!checked) setSelected(value);
        },
        disabled: checked,
        WorkProductInput: WorkProductInput,
        question2: question,
        value: workValue,
        onChange: setWorkValue,
        disabled2: checked,
        conditional:
          checked &&
          renderHtml("DemoLesson-3", {
            className: `mt-5 rounded-2xl p-4 ${answerCorrect ? "bg-accent" : "bg-secondary"}`,
            conditional: answerCorrect
              ? t("Isso mesmo!", "That’s right!")
              : t("Vamos entender.", "Let’s understand."),
            content: question.explanation[language],
          }),
        disabled3:
          !selected || (!!question.workProduct && selected !== "D" && parsed === undefined),
        onClick: next,
        conditional2: checked
          ? index === questions.length - 1
            ? t("Concluir lição", "Complete lesson")
            : t("Continuar", "Continue")
          : t("Verificar resposta", "Check answer"),
        ArrowRight: ArrowRight,
      }),
  });
}
function DemoComplete({ lessonId, onNext, onAssessment }) {
  const { t, language } = useKare();
  const lesson = getBlueprint(lessonId);
  return renderHtml("DemoComplete", {
    PlantIllustration: PlantIllustration,
    stage: 3,
    t: t,
    content: lesson.title[language],
    onClick: onNext,
    conditional:
      lesson.hasAssessment &&
      renderHtml("DemoComplete-2", { onClick: onAssessment, Award: Award, t: t }),
  });
}
function DemoDiagnostic({ profile, onDone }) {
  const { t } = useKare();
  const [instructionsRead, setInstructionsRead] = useState(false);
  const ids =
    profile.id === "finance"
      ? ["EML-03-Q001", "XLS-03-Q001", "SEC-01-Q001"]
      : ["EML-03-Q001", "WPP-03-Q001", "SEC-01-Q001"];
  const questions = ids
    .map((id) => diagnosticQuestions.find((item) => item.id === id))
    .filter((item) => !!item);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const question = questions[index];
  const next = () => {
    const isCorrect = selected === demoAnswers[question.id];
    if (isCorrect) setCorrect((value) => value + 1);
    if (index === questions.length - 1) setDone(true);
    else {
      setIndex((value) => value + 1);
      setSelected("");
    }
  };
  if (!instructionsRead)
    return renderHtml("DemoDiagnostic", {
      QuizInstructions: QuizInstructions,
      onStart: () => setInstructionsRead(true),
      t: t,
    });
  if (done)
    return renderHtml("DemoDiagnostic-2", {
      PlantIllustration: PlantIllustration,
      stage: 2,
      t: t,
      correct: correct,
      length: questions.length,
      onClick: onDone,
      ArrowRight: ArrowRight,
    });
  return renderHtml("DemoDiagnostic-3", {
    t: t,
    conditional: index + 1,
    length: questions.length,
    VisualQuestion: VisualQuestion,
    key: question.id,
    question: question,
    selected: selected,
    onSelect: setSelected,
    disabled: !selected,
    onClick: next,
    ArrowRight: ArrowRight,
  });
}
function DemoAssessment({ lessonId, onDone, onRetry }) {
  const { t } = useKare();
  const lesson = getBlueprint(lessonId);
  const questions = diagnosticQuestions
    .filter((item) => item.competencyId === lesson.competencyId)
    .slice(0, 5);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [answers, setAnswers] = useState([]);
  const [score, setScore] = useState(null);
  const question = questions[index];
  const next = () => {
    const all = [...answers, selected];
    if (index < questions.length - 1) {
      setAnswers(all);
      setIndex((value) => value + 1);
      setSelected("");
    } else
      setScore(
        Math.round(
          (all.filter((answer, i) => answer === demoAnswers[questions[i]?.id ?? ""]).length /
            questions.length) *
            100,
        ),
      );
  };
  if (score !== null) {
    const passed = score >= 80;
    return renderHtml("DemoAssessment", {
      Award: Award,
      conditional: passed
        ? t("Lição concluída!", "Lesson complete!")
        : t("Revise e tente novamente.", "Review and try again."),
      score: score,
      conditional2: passed
        ? renderHtml("DemoAssessment-2", { onClick: onDone, t: t })
        : renderHtml("DemoAssessment-3", {
            onClick: () => {
              setScore(null);
              setIndex(0);
              setAnswers([]);
              setSelected("");
              onRetry();
            },
            t: t,
          }),
    });
  }
  return renderHtml("DemoAssessment-4", {
    t: t,
    VisualQuestion: VisualQuestion,
    key: question.id,
    question: question,
    selected: selected,
    onSelect: setSelected,
    disabled: !selected,
    onClick: next,
    conditional:
      index === questions.length - 1 ? t("Enviar", "Submit") : t("Continuar", "Continue"),
    ArrowRight: ArrowRight,
  });
}
function DemoPassport({ onHome }) {
  const { t } = useKare();
  return renderHtml("DemoPassport", {
    PitayaMark: PitayaMark,
    Award: Award,
    t: t,
    onClick: onHome,
  });
}
