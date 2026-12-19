# Pitaya

Pitaya is a functional hackathon MVP for personalized digital workforce learning for mature professionals in underserved Brazilian communities. Its primary interface is Brazilian Portuguese, with an English development toggle. The central principle is: **experience should open doors, not close them**.

## Edit the frontend

See [EDITING.md](EDITING.md) for the HTML template locations, JavaScript controllers, styling and translation instructions.

## Run locally

```sh
bun install
bun run dev
```

The app uses TanStack Start, React 19, TypeScript, Tailwind CSS 4, TanStack Query and Lovable Cloud. Run tests with:

```sh
bunx vitest run --maxWorkers=2
```

## Configuration

Lovable Cloud supplies the public backend URL and publishable key through `.env`. `.env.example` documents the variables without credentials. The AI Gateway uses the managed `LOVABLE_API_KEY` on the server only; it is never sent to browser code. Email/password, Google and Lovable sign-in are enabled for this project. Email confirmation remains enabled.

## What is implemented

- Public welcome, registration, login, password recovery, privacy consent and persistent sessions.
- Fourteen-question, one-question-per-screen onboarding with save/resume, optional skipping and narration.
- Familiarity screening and an adaptive diagnostic with ten scenario, standard and visual questions selected by goals and familiarity.
- Original Outlook, spreadsheet and Drive training recreations with percentage-based markers, responsive zoom/pan, large answer controls and text alternatives. All examples use sample data.
- Private diagnostic evidence and competency states. “Ainda não sei” is recorded as a learning opportunity.
- Server-side AI pathway and lesson personalization using only approved lesson IDs and reviewed competency definitions. Reviewed local fallbacks remain available if AI cannot complete.
- Interactive lessons, guided feedback, persistent progress, garden stages and non-punitive completion celebrations.
- Independent five-question assessments for EML-03 and XLS-03. The backend controls scoring, the 80% threshold and credential issuance. Correct answers are not returned before submission.
- Printable credentials with QR verification. Public verification exposes no learner name or personal data.
- Personal garden, passport, accessibility settings, low-bandwidth option, feedback reporting and account deletion.
- Clearly labeled demo job listings, competency comparisons, saved jobs and external job-search links. Jobs are accessible before training is complete.
- Contextual AI companion for signed-in learners, browser speech synthesis and push-to-talk speech recognition where supported. The microphone never starts automatically.
- One demo profile, Marlene, with a personalized pathway. Demo content and grading run locally and never issue real verifiable credentials.

## AI architecture

`src/lib/ai.server.ts` uses `@lovable.dev/ai-gateway` with `openai/gpt-6.1-sol` on the Responses surface. Calls stream to completion on the server and use strict JSON Schema output validated by Zod. Pathway generation may select only IDs from `lessonBlueprints`. Lesson generation personalizes explanations while preserving the reviewed objective and approved visual question templates. The AI cannot grade independent assessments or issue credentials. A reviewed deterministic fallback is stored and labeled when AI is unavailable.

## Competency sources

The reviewed catalog is in `src/lib/kare-content.ts`; each competency records its curriculum version, prerequisites, pathways, review status and source. References include DigComp 3.0 as a general framework, official Microsoft Support for Outlook and SOMA/SUM, and official Google Drive Help for access roles. Pitaya does not claim partnership, endorsement, accreditation or verified framework outcome IDs. Official source pages are linked in the catalog and visual exercises.

## Jobs and provider restrictions

`src/lib/job-providers.ts` defines a modular provider interface, demo provider and intentionally unconfigured restricted provider. No LinkedIn or Glassdoor API endpoints are invented, no restricted pages are scraped and no applications are submitted automatically. Demo companies and vacancies are examples and visibly labeled; salaries are not fabricated. External buttons open job-search pages where users can look for real opportunities themselves.

## Privacy and credentials

Private learner tables use row-level policies scoped to the authenticated user. Credential inserts are not granted to learners; issuance uses a verified server session and deterministic grading. Account deletion cascades through learner records. Public credential verification returns only competency, result, issue date, curriculum, status and identifier.

Pitaya credentials are internal prototype evidence of knowledge and procedural recognition in multiple-choice assessments. They are not official Microsoft certifications, nationally accredited qualifications, proof of practical software mastery or Open Badges-compliant credentials.

## Remaining MVP limitations

- The reviewed interactive catalog is intentionally smaller than the full target competency framework; only EML-03 and XLS-03 currently have five-question credential assessments.
- Live job retrieval needs an authorized provider, documented endpoints and credentials. The current release uses labeled demo data and external searches.
- Voice uses browser speech capabilities, so recognition availability varies. Continuous hands-free sessions and cloud transcription are not enabled.
- Downloadable offline lesson packs are not included; low-bandwidth mode and lightweight vector illustrations are available.
- Demo AI calls are replaced by local curated content so judges do not need accounts or spend AI usage. Signed-in pathways, lessons and companion use the AI Gateway.
