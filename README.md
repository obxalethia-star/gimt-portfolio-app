# GMIT Portfolio

The home base of active management for the Global Markets Investment Team (GMIT) at UJ Invest — real-time charts, a personal watchlist, price alerts and AI-written market news emails.

## Features

- **Dashboard** — market overview, stock heatmap, top stories and market quotes (TradingView widgets)
- **Search** — `Ctrl/⌘ + K` command palette to find any stock and star it into your watchlist
- **Stock details** — candlestick and baseline charts, technical analysis, company profile and financials
- **Watchlist** — live price, change, market cap and P/E for every saved stock, plus news for your holdings
- **Price alerts** — get an email when a stock moves above or below your target
- **Emails** — AI-personalised welcome email and a daily market news summary (Gemini + Nodemailer, scheduled with Inngest)
- **Public society site** — about, current executive committee, platform, proposed GMIT Labs, Finance Futures proposal, partner status and contact pages
- **Member Learn area** — private curriculum at `/learn`, role roadmaps for Global/Local Markets, Marketing and Treasury, five-step competency self-ratings, flashcards and per-member lesson progress. Lesson workspaces at `/learn/[section]/session/[lessonId]` include guided steps, practice tasks, owner-only lesson notes, private unscored checkpoint responses, resource links and the existing lesson-status control.
- **Learning tutor and book library** — member workspaces can ask the server-side tutor for an explanation. It checks approved book passages before supplementary web search, cites source pages and never includes private notes or committee handovers in its context. Web supplements require the optional server-side `TAVILY_API_KEY`.
- **Learning Hub engineering plan** — phased scope, architecture constraints, decisions and acceptance gates in [docs/learning-hub/IMPLEMENTATION_PLAN.md](docs/learning-hub/IMPLEMENTATION_PLAN.md)
- **Private evidence and handovers** — members can upload their own certificates and committee handover PDFs; administrator-only records can be stored in the internal library

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · Better Auth · MongoDB + Mongoose · Inngest · Finnhub · Google Gemini · Nodemailer

## Getting started

**Prerequisites:** Node.js 22+, a MongoDB database, and API keys for Finnhub and Gemini.

1. Install dependencies

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values

   | Variable | What it's for |
   | --- | --- |
   | `NEXT_PUBLIC_BASE_URL` | Public URL of the app (used for links and images in emails) |
   | `FINNHUB_API_KEY` | Stock search, quotes, company profiles and news |
   | `MONGODB_URI` | MongoDB connection string |
   | `BETTER_AUTH_SECRET` / `BETTER_AUTH_URL` | Authentication |
   | `GEMINI_API_KEY` | Writes the welcome email, daily news summary and learning tutor responses |
   | `TAVILY_API_KEY` | Optional, bounded web search for the signed-in learning tutor |
   | `LEARNING_TUTOR_ENABLED` | Set to `false` to disable the learning tutor without changing other Gemini features |
   | `LEARNING_EMBEDS_ENABLED` | Set to `false` to use external course links instead of in-app embedded views |
   | `NODEMAILER_EMAIL` / `NODEMAILER_PASSWORD` | Gmail address and app password that send the emails |

3. Check the database connection

   ```bash
   npm run test:db
   ```

4. Start the app

   ```bash
   npm run dev
   ```

5. In a second terminal, start the Inngest dev server so the welcome email, daily news and price alerts run locally

   ```bash
   npx inngest-cli@latest dev
   ```

Open [http://localhost:3000](http://localhost:3000) and create an account.

## UJ Invest site and member learning

- The public society site lives at `/`, with `/about`, `/team`, `/platform`, `/labs`, `/hackathon`, `/partners` and `/contact` pages. It contains no member training content.
- The existing Global Markets dashboard lives at `/dashboard`; Local Markets remains at `/local`. The existing account system and authenticated header are reused.
- Signed-in members open the Learn tab at `/learn`. Curriculum routes stay at `/learn/agents`, `/learn/cloud`, `/learn/blockchain`, `/learn/intelligence`, `/learn/toolbox`, `/learn/hackathon`, `/learn/library`, `/learn/committee` and `/learn/support`.
- Learn is internal training for the UJ Invest executive and subcommittee members delivering the proposed UJ Invest × Roostoo Finance Futures Hackathon, alongside year-round role development. The `/learn/hackathon` route covers committee planning, mentor readiness, assessment, event operations and handover; it is not participant training. BACISS 2026 is a separate event, used only as a reference for topic coverage and learning structure. Its event and curriculum are not presented as UJ Invest material.
- After completing all AI Agents learning blocks, members receive a recommendation to use Community Voice as a RAG and agent workflow capstone. `/learn/agents/community-voice` embeds the separate Agentic AI at UJ course site; this capstone is not the UJ Invest × Roostoo hackathon.
- Lesson status, owner-only lesson notes, unscored checkpoint responses and competency self-ratings are stored per member in MongoDB. Checkpoint responses do not change competency ratings. Certificate uploads are private to the uploading member (PDF/JPG/PNG, 4 MB maximum). Handover PDFs are available to signed-in members; proposals, minutes and briefs can be restricted to administrators (PDF, 10 MB maximum).
- Members manage an end-of-term request from Profile. Approved exits change the current role to Alumni and retain the prior role, department, term year and approvals on the existing Better Auth `user` record. Request, approval and completion events use the existing `adminactivities` audit collection; no term-specific collection is added.
- Executive committee exits need an approved officer quorum: President + Vice President or Vice President + Secretary General. A President’s own exit uses Vice President + Secretary General, a Vice President’s uses President + Secretary General, and the Secretary General’s uses President + Vice President. Subcommittee exits need the department executive plus either the Vice President or Secretary General. Signers are checked against active roles when they approve.
- GMIT Labs is described as proposed and not yet established. Finance Futures Hackathon dates remain “to be confirmed” because the source proposals differ. Proposed partner discussions are labelled as proposed, not signed.
- The public Team page lists names and executive roles verified from the society’s public materials. Study programme, years served and the full subcommittee roster still need an approved source list before those profiles can be completed.

### Practical assessments and AI competency review

Competency ratings in Learn are member self-assessments. They are useful for choosing development work, but they are not evidence that a person has demonstrated the skill. Lesson workspaces now accept append-only practical text submissions and show a reviewer queue to the President, Vice President and the relevant portfolio head. The queue is read-only: submissions are not yet linked to role-specific competencies or rubrics, are not scored, and reviewers cannot record decisions yet. Planned practical assessments will adapt to the duties and skills in the documents for a member's current role, compare submitted evidence with a reviewed role-specific rubric, then recommend areas to develop. They support training and handover; they do not qualify a person for appointment or change role standing. A separate assessment agent will provide structured, evidence-linked advice; it will remain distinct from the financial valuation workflow and the learning tutor. A human reviewer will confirm assessment results, with the President and Vice President reviewing executive submissions and relevant department/portfolio heads reviewing subcommittee submissions.

Role-contract processing, storage and access rules are not yet approved. The planned design keeps the raw contract restricted and uses only a human-reviewed, versioned role profile and rubric for assessment. The assessment agent must not use a contract to change a member's role, standing, access or self-rating.

Assessment design should include:

- A role-specific task, rubric, sample data and reference solution for each competency.
- Evidence from the member’s work (for example, calculations, code, a research note or a budget) rather than certificate titles alone.
- A benchmark set reviewed by a subject-matter lead, with pass criteria, partial-credit rules, accessibility accommodations and a retake or appeal path.
- An AI evaluator that cites the exact evidence supporting each recommendation, reports uncertainty and separates feedback from human-reviewed evidence.
- A role profile derived from the member's current role documents, with each duty or skill requirement tied to a source page/clause and reviewed by the appropriate role lead before use.
- Privacy boundaries that exclude raw contracts, private notes and unnecessary identifiers from model prompts, traces and evaluation datasets by default.
- Calibration checks against expert-reviewed examples, periodic bias/error reviews and human review before the result informs a member's development plan. The result must not determine appointment, continued service, access or opportunities.

For example, a linear-regression assessment could ask a member to fit a model on a provided training set, interpret coefficients, inspect residuals, explain assumptions and report a held-out error. A separate logistic-regression task should assess classification thresholds, confusion-matrix measures, calibration and the limits of the selected data. The assessment should verify the demonstrated method, not infer logistic-regression skill from a linear-regression certificate.

Until those assessments and benchmarks are reviewed and implemented, the app must present competency levels as self-reported guidance only; certificates are supporting evidence, not proof of proficiency.

## Background jobs (Inngest)

| Function | Trigger | What it does |
| --- | --- | --- |
| `sign-up-email` | `app/user.created` | Sends the personalised welcome email |
| `daily-news-summary` | Every day at 12:00 UTC | Emails each user a summary of news for their watchlist |
| `check-stock-alerts` | Every 5 minutes | Emails users whose price alerts were hit |
| `index-learning-book` | `app/learning-book.index` | Extracts approved course-book pages and builds the MongoDB search index |

The alert schedule lives in `ALERT_CHECK_CRON` in `lib/constants.ts`.
