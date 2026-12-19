export type Language = "pt" | "en";
export type Difficulty = 1 | 2 | 3;

export interface LocalText {
  pt: string;
  en: string;
}

export interface AnswerOption {
  id: string;
  label: LocalText;
  hotspot?: { x: number; y: number };
}

export interface VisualTemplate {
  kind: "email" | "spreadsheet" | "drive" | "browser";
  assetId: string;
  application: string;
  applicationEn: string;
  version: string;
  sourceUrl: string;
  alt: LocalText;
}

export interface KareQuestion {
  id: string;
  competencyId: string;
  type: "visual_hotspot" | "scenario" | "standard";
  difficulty: Difficulty;
  prompt: LocalText;
  options: AnswerOption[];
  explanation: LocalText;
  visual?: VisualTemplate;
  criticalSafety?: boolean;
  workProduct?: { label: LocalText; unit: "money" | "count" };
}

export interface Competency {
  id: string;
  name: LocalText;
  category: LocalText;
  objective: LocalText;
  duration: number;
  sourceLabel: string;
  sourceUrl: string;
  prerequisites: string[];
  pathways: string[];
  curriculumVersion: string;
  reviewStatus: "reviewed";
}

export interface LessonBlueprint {
  id: string;
  competencyId: string;
  title: LocalText;
  summary: LocalText;
  duration: number;
  hasAssessment: boolean;
}

export interface QuestionnaireQuestion {
  id: string;
  title: LocalText;
  hint?: LocalText;
  multiple: boolean;
  required: boolean;
  options: { id: string; label: LocalText }[];
}

export interface JobTranslation {
  title: string;
  company: string;
  location: string;
  workMode: string | null;
  employmentType: string | null;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  matchedCompetencies: string[];
  developmentSkills: string[];
  source: string;
  retrievedAt: string;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: string | null;
  employmentType: string | null;
  salaryRange: string | null;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  matchedCompetencies: string[];
  developmentSkills: string[];
  source: string;
  originalUrl: string;
  applicationUrl: string;
  retrievedAt: string;
  postedAt: string | null;
  expiresAt: string | null;
  isDemo: boolean;
  english?: JobTranslation;
}

export interface LearnerBootstrap {
  profile: {
    userId: string;
    preferredName: string;
    ageRange: string | null;
    language: string;
    accessibility: Record<string, string | number | boolean | null>;
    lowBandwidth: boolean;
    onboardingStep: string;
  } | null;
  questionnaire: Record<string, string[]>;
  competencies: {
    competencyId: string;
    status: string;
    evidenceCount: number;
    correctCount: number;
  }[];
  learningPath: {
    id: string;
    pathwayType: string;
    title: string;
    titleEn: string;
    summary: string;
    summaryEn: string;
    lessonIds: string[];
    aiGenerated: boolean;
  } | null;
  progress: { lessonId: string; competencyId: string; status: string; currentStep: number; score: number | null }[];
  credentials: {
    id: string;
    competencyId: string;
    credentialIdentifier: string;
    score: number;
    issuedAt: string;
    verificationStatus: string;
  }[];
  savedJobs: JobListing[];
}

export interface DiagnosticState {
  attemptId: string;
  pathway: string;
  status: string;
  currentIndex: number;
  total: number;
  question: KareQuestion | null;
  strengths: string[];
  focus: string[];
}

export interface GeneratedLesson {
  id: string;
  competencyId: string;
  title: LocalText;
  objective: LocalText;
  relevance: LocalText;
  explanation: LocalText;
  demonstrationSteps: LocalText[];
  questions: KareQuestion[];
  aiGenerated: boolean;
  curriculumVersion: string;
  currentStep: number;
}
