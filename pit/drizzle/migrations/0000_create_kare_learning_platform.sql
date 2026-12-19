CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_name text NOT NULL,
  age_range text,
  language text NOT NULL DEFAULT 'pt-BR',
  accessibility jsonb NOT NULL DEFAULT '{}'::jsonb,
  privacy_accepted_at timestamptz NOT NULL,
  low_bandwidth boolean NOT NULL DEFAULT false,
  onboarding_step text NOT NULL DEFAULT 'questionnaire',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own profile" ON public.profiles FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.questionnaire_responses (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.questionnaire_responses TO authenticated;
GRANT ALL ON public.questionnaire_responses TO service_role;
ALTER TABLE public.questionnaire_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own questionnaire" ON public.questionnaire_responses FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.diagnostic_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  pathway text NOT NULL,
  question_ids text[] NOT NULL,
  current_index integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'in_progress',
  strengths text[] NOT NULL DEFAULT '{}',
  focus text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE INDEX diagnostic_attempts_user_created_idx ON public.diagnostic_attempts(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.diagnostic_attempts TO authenticated;
GRANT ALL ON public.diagnostic_attempts TO service_role;
ALTER TABLE public.diagnostic_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own diagnostics" ON public.diagnostic_attempts FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.diagnostic_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id uuid NOT NULL REFERENCES public.diagnostic_attempts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  question_id text NOT NULL,
  competency_id text NOT NULL,
  selected_option text NOT NULL,
  is_correct boolean NOT NULL,
  knowledge_state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(attempt_id, question_id)
);
CREATE INDEX diagnostic_responses_attempt_idx ON public.diagnostic_responses(attempt_id);
CREATE INDEX diagnostic_responses_user_idx ON public.diagnostic_responses(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.diagnostic_responses TO authenticated;
GRANT ALL ON public.diagnostic_responses TO service_role;
ALTER TABLE public.diagnostic_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own diagnostic answers" ON public.diagnostic_responses FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.user_competencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  competency_id text NOT NULL,
  status text NOT NULL DEFAULT 'not_assessed',
  evidence_count integer NOT NULL DEFAULT 0,
  correct_count integer NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'diagnostic',
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, competency_id)
);
CREATE INDEX user_competencies_user_idx ON public.user_competencies(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_competencies TO authenticated;
GRANT ALL ON public.user_competencies TO service_role;
ALTER TABLE public.user_competencies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own competency evidence" ON public.user_competencies FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.learning_paths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  pathway_type text NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  lesson_ids text[] NOT NULL,
  ai_generated boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX learning_paths_user_created_idx ON public.learning_paths(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_paths TO authenticated;
GRANT ALL ON public.learning_paths TO service_role;
ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own learning paths" ON public.learning_paths FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  competency_id text NOT NULL,
  title text NOT NULL,
  content jsonb NOT NULL,
  ai_generated boolean NOT NULL DEFAULT false,
  curriculum_version text NOT NULL DEFAULT 'KARE-2026.1',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lessons_user_competency_idx ON public.lessons(user_id, competency_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lessons TO authenticated;
GRANT ALL ON public.lessons TO service_role;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own lessons" ON public.lessons FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'not_started',
  current_step integer NOT NULL DEFAULT 0,
  score integer,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);
CREATE INDEX lesson_progress_lesson_idx ON public.lesson_progress(lesson_id);
CREATE INDEX lesson_progress_user_idx ON public.lesson_progress(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_progress TO authenticated;
GRANT ALL ON public.lesson_progress TO service_role;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own lesson progress" ON public.lesson_progress FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.assessment_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  competency_id text NOT NULL,
  score integer NOT NULL,
  passed boolean NOT NULL,
  answers jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assessment_results_user_created_idx ON public.assessment_results(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessment_results TO authenticated;
GRANT ALL ON public.assessment_results TO service_role;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own assessments" ON public.assessment_results FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  competency_id text NOT NULL,
  credential_identifier text NOT NULL UNIQUE,
  score integer NOT NULL,
  assessment_type text NOT NULL DEFAULT 'independent_knowledge',
  curriculum_version text NOT NULL DEFAULT 'KARE-2026.1',
  verification_status text NOT NULL DEFAULT 'valid',
  issued_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX credentials_user_issued_idx ON public.credentials(user_id, issued_at DESC);
CREATE INDEX credentials_identifier_idx ON public.credentials(credential_identifier);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.credentials TO authenticated;
GRANT ALL ON public.credentials TO service_role;
ALTER TABLE public.credentials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners read their own credentials" ON public.credentials FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Learners delete their own credentials" ON public.credentials FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.saved_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  job_id text NOT NULL,
  job_data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, job_id)
);
CREATE INDEX saved_jobs_user_created_idx ON public.saved_jobs(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_jobs TO authenticated;
GRANT ALL ON public.saved_jobs TO service_role;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own saved jobs" ON public.saved_jobs FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.user_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  page_context text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX user_feedback_user_created_idx ON public.user_feedback(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_feedback TO authenticated;
GRANT ALL ON public.user_feedback TO service_role;
ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners manage their own feedback" ON public.user_feedback FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));