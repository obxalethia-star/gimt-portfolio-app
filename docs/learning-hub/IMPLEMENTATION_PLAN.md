# UJ Invest Learning Hub Implementation Plan

**Status:** Implementation in progress; route, checkpoint storage, private notes and Gemini-first, library-first tutoring are approved. Tavily app activation is deferred until all other approved phases are complete. Assessment review authority is now defined; role-document data handling and subject-lead validation remain prerequisites for scoring.  
**Reviewed:** 2026-12-09  
**Scope:** Private, signed-in learning experience inside the existing GMIT/UJ Invest application

This file is the source of truth for planning and delivering the learning-hub work. Read it before changing the Learn routes, content, persistence, AI tutor, or deployment. Update its phase status and decisions as the work progresses.

## Product boundary

The learning hub is an internal member feature under the existing `/learn` area. It is separate from the public society website. BACISS is a reference for learning structure and technical subject matter; it is not the Financial Futures Hackathon hosted by UJ Invest and Roosto. The Community Voice project is a proposed AI/RAG capstone, not a copy of BACISS or its hackathon.

## Verified starting point

- The app uses Next.js 16.2.12 App Router, Better Auth, MongoDB with Mongoose, and existing server actions. The repository `AGENTS.md` requires consulting the installed Next.js guides in `node_modules/next/dist/docs/` before writing Next.js code.
- `/learn` and `/learn/[section]` already provide the private overview and learning tracks. Track content is currently defined in `lib/learning/content.ts`.
- `LearningProgress` stores one user/lesson status (`not_started`, `in_progress`, or `done`), a completion timestamp, and an optional `lastOpenedAt` timestamp for the member-portal course banner. Its unique key remains user plus lesson. Members still set completion status manually; `lastOpenedAt` records only an in-app course/lesson route open.
- `LearningCompetency` stores a member's 1-5 self-rating. This is guidance, not demonstrated ability. The current learning library also stores organization documents; it is not a lesson-notes store.
- The Gemini API key is already used by server-side valuation code. Reuse the server-side integration pattern only; never send the key to the browser. Gemini is the tutor's primary response/query path. Tavily is the selected optional web supplement, but app activation is deferred until the final phase after Phases 0–8 and member-portal dashboard acceptance. The `TAVILY_API_KEY` placeholder is empty in `.env.example`; no app runtime key was configured during CLI setup.
- The existing learning-document library stores handover/programme PDFs in MongoDB with Mongoose, and the current PDF extraction path uses `unpdf`. Inngest is already used for background work. Keep the book catalog and page passages in the same MongoDB architecture, separate from committee handovers.
- **Live database verification (2026-12-09):** A read-only MongoDB client query and the repository's `npm run test:db` connectivity check using the configured `MONGODB_URI` failed during server selection. No member records or indexes were returned and no database writes were made. Live role/history and index checks need a working Atlas connection or the required network access.
- The CareerOS archive at `C:\Users\kamoo\Documents\career-os.zip` contains `apps/web/components/dashboard/ApplyWorkspace.tsx`. Its useful pattern is a full-viewport, adjustable split workspace, tabs, saved preparation notes, an embedded external page when permitted, and a side-by-side external-window fallback.
- CareerOS's `apps/web/app/(dashboard)/dashboard/competency/page.tsx`, `benchmarks/page.tsx`, `lib/server/growth.ts`, and `packages/core/src/readiness.ts` compare a person's evidence-derived skill levels with a selected role's weighted standards, keep credential/stage gates separate, rank weighted skill gaps, and link resources. In the inspected code, this calculation is deterministic; self-assessments receive reduced credit, evidence tiers cap their credited level, and evidence does not stack. Reuse those evidence and gap-analysis principles, not its employment-readiness labels, job-selection purpose, benchmark numbers, or exact credit weights.

## Engineering theory that governs the work

The user-provided books are the engineering theory base for this plan. Apply their principles to the existing application; do not copy their example architectures or introduce technologies solely because a book discusses them.

| Source | Principles applied to this project |
| --- | --- |
| Robert C. Martin, *Clean Architecture* | Keep learning policy and completion rules distinct from Next.js and provider details; use clear boundaries and preserve the working application's dependency direction. A chapter's architecture is not a mandate to rewrite the app. |
| Gamma, Helm, Johnson and Vlissides, *Design Patterns* | Select a pattern only when a recurring design problem exists. Separate provider-specific embed/progress behavior behind a small adapter where that removes real duplication. |
| Martin Kleppmann, *Designing Data-Intensive Applications* | Make trade-offs explicit; maintain reliable, evolvable records and clear ownership of state. Avoid claiming external progress the app cannot observe. |
| Nathan Marz and James Warren, *Big Data: Principles and Best Practices of Scalable Realtime Data Systems* | Prefer clear facts and derived views; consider reliability, scalability and maintainability together. Its batch/serving/speed architecture is not a reason to add a pipeline or event-sourcing layer to this app. |
| Brendan Burns, *Designing Distributed Systems* | Use adapters at system boundaries and treat external services as failure-prone. Sidecar, ambassador, Kubernetes, and other deployment patterns are examples, not required infrastructure for this feature. |
| Chip Huyen, *Designing Machine Learning Systems* | Evaluate model behavior in its real workflow; use representative evaluation cases, monitoring and iterative improvement. Keep model-generated guidance distinct from member evidence and human-reviewed outcomes. |
| S. Sarferaz, *Embedding Artificial Intelligence into ERP Software* | Integrate AI into an existing user workflow with business and technology needs, governance and human responsibility considered together. |
| Steven S. Skiena, *The Algorithm Design Manual* | Use complexity and cost reasoning where relevant (for example, bounded context, retrieval, timeouts and rate limits); do not optimize prematurely. |

The source PDFs are in `E:\Desktop\Engineering & Software`. Relevant contents pages were checked for all eight books; full text was extracted for seven and searched for selected terms in five, while Skiena's contents and opening analysis chapters were scanned. This was not a line-by-line scholarly review of every page. Re-read the relevant chapter pages before relying on a disputed or detailed interpretation.
Selected sections and concepts identified for the engineering work:

- Clean Architecture: design principles and chapters on boundaries, policy, business rules, use cases and architecture independence.
- Design Patterns: how patterns solve design problems, how to select/use a pattern, and the document-editor case study.
- Big Data: desired system properties, incremental-architecture trade-offs, fact-based data modeling, and batch/serving/speed layers.
- Designing Distributed Systems: single-node, serving and batch patterns, including sidecar, ambassador and adapter concepts.
- Designing Machine Learning Systems: system design, data distribution, deployment, monitoring, evaluation and feedback loops.
- Designing Data-Intensive Applications: system trade-offs, data models and evolution, transactions, and stream processing.
- Embedding Artificial Intelligence into ERP Software: intelligent-ERP business/technology views, workflow integration and governance.
- The Algorithm Design Manual: algorithm analysis, Big-O notation and growth rates.

## Non-negotiable application constraints

1. Preserve the current Next.js App Router, Better Auth, MongoDB/Mongoose, server-action and server-only conventions. Read the relevant installed Next.js documentation before any Next.js code change.
2. Keep member content and progress behind existing authentication. Do not put internal lessons or personal progress on public routes.
3. Keep the existing UJ Invest brand tokens and blue styling. Do not invent a palette or change global CSS as part of this work.
4. Do not introduce another database, vector store, service, queue, deployment platform or background-processing system without documenting the need and receiving the user's decision.
5. Do not expose provider keys or private member notes in client code, URLs, logs, or model prompts without an explicit, scoped need.
6. Do not bypass a content provider's embedding or authentication controls. If embedding is refused, provide a clearly labeled new-tab fallback.
7. Keep self-ratings, certificates, AI suggestions, watched time, checkpoint results and human-reviewed practical competency as distinct evidence types.
8. Search the shared learning-book library before the web. Never retrieve committee handovers or administrator-only documents for tutoring. Keep both source types visible and cite them separately.

## Decisions required before implementation

- **Lesson workspace route:** Accepted by the user on 2026-12-06: `/learn/[section]/session/[lessonId]`. Preserve the existing `/learn/agents/community-voice` page.
- **Progress storage shape:** Approved and implemented on 2026-12-06: keep `LearningProgress` as lesson status and store each checkpoint response in a separate append-only Mongoose attempt record with member, lesson, checkpoint, answer/result, rubric version and timestamp. Current reflection responses remain `not_assessed` with no rubric version.
- **External lesson-source coverage:** Approved by the user on 2026-12-07: let a member mark each cited lesson source covered after completing or reading the relevant material on that source. Store this self-reported, reversible checkbox state in a separate Mongoose record keyed by member, lesson and stable source ID. Do not modify `LearningProgress`, competency, checkpoint or assessment records; do not imply that external site activity is observed automatically.
- **Lesson notes storage:** Approved and implemented on 2026-12-06: use a separate private note record per member and lesson; only the owner may read, update or delete it. Notes are not shared with committee members and do not expire automatically.
- **Tutor behavior:** Approved by the user on 2026-12-07 and clarified on 2026-12-09: search the shared learning library first and have Gemini handle the main explanation. If a learner remains stuck or the library lacks a useful passage, Sigma may recommend an optional web supplement. Tavily must require an explicit learner action; it is never called automatically for ordinary prompts. Recommend a relevant book chapter and exact page(s), with a link that opens the authorized PDF at that page where supported.
- **Web search provider:** Tavily Search is the selected optional supplement. Its application integration and activation are deferred until the final phase, after Phases 0–8 and member-portal dashboard acceptance. Until then, keep web search fail-closed; do not query Tavily from the app. The app will require a server-side `TAVILY_API_KEY` when that phase is approved for implementation.
- **Book ingestion:** Add an admin-curated course-book catalog and page-level index inside the existing MongoDB database. Keep committee handovers in their existing library flow. Reuse the installed PDF extraction dependency and existing Inngest workflow; do not add a database, vector service or file-storage provider. Static review confirms the 48-hour TTL applies to unfinished uploads: completion clears the book expiry before queueing indexing, and upload parts have their own expiry. Live MongoDB index behavior still needs review.
- **Course provider embeds:** Test the selected provider URLs and documented policies. Maintain an explicit provider allowlist; never accept an arbitrary URL for server-side probing. A read-only `HEAD https://app.remix.live/` probe on 2026-12-09 returned HTTP 200 without `X-Frame-Options` or `Content-Security-Policy` in that response; this does not verify iframe rendering, sign-in or browser behavior. Manual browser review remains required.
- **Side-by-side learning view:** The user now prefers the external course in a separate, normal browser window while the UJ Invest app switches to a focused lesson view with Study, Practice, and Notes & Sigma AI tabs. Do not add a remote-browser provider for this workflow. The browser may request a right-side popup position/size, but the web app cannot force Windows or another desktop environment to snap windows; give learners clear keyboard/window-manager instructions. Top-level external pages use the learner's current browser profile, so Hugging Face may keep its own login session according to its policies. The app must not read or store those credentials or promise a session lifetime. A request asking Hugging Face to allow `https://gimt-portfolio-app.vercel.app` or provide an official embed option was sent to `website@huggingface.co` on 2026-12-07; response pending. A direct iframe remains subject to the provider's frame policy, and no headers are rewritten.
- **Remote-browser alternatives researched, not selected:** Browserless Free lists 1,000 units/month (about eight hours total browser time) but a two-minute maximum per session. Browserbase Free lists one browser hour/month, a 15-minute session maximum, and seven-day data retention; its platform promotes live session observability and recordings. Browserless also publishes a free self-hosted Docker image under SSPL-1.0 for open-source projects, prototyping and evaluation, but it requires our own browser host, does not provide the full hosted live-debugging feature set, and its stated terms may require a commercial license for a closed-source commercial deployment. These hosted/self-hosted options need more privacy, licensing and operational review and are unnecessary for the selected separate-window workflow. See [Browserless pricing](https://www.browserless.io/pricing), [Browserless open-source Docker deployment](https://docs.browserless.io/enterprise/open-source), [Browserless self-hosted FAQ](https://www.browserless.io/platform/self-hosted), [Browserbase pricing](https://www.browserbase.com/pricing), and [Browserbase live view/observability](https://www.browserbase.com/observability).
- **Role-contract processing:** Before adaptive scoring, confirm who may upload/read member role contracts, where they are stored, how long they are retained, and what contract text may be processed by the configured model provider. The assessment must adapt to role requirements extracted from these documents; the default design sends an approved, source-referenced role profile rather than the full raw contract to Gemini.

### Decision record — 2026-12-06 through 2026-12-09

- **Accepted:** Use `/learn/[section]/session/[lessonId]` for in-app lesson workspaces. Keep the Community Voice project page at its existing URL.
- **Accepted:** Keep lesson status in `LearningProgress`; add append-only checkpoint responses, initially unscored, and a separate owner-only editable/deletable note per member and lesson. Notes do not expire automatically. Neither record changes a competency self-rating.
- **Implemented:** Added owner-filtered checkpoint history and lesson-note reads, authenticated server actions, idempotent append-only responses, and explicit note save/delete states in the lesson workspace. Database behavior and the browser experience have not been run or manually reviewed in this session.
- **Initial embed allowlist:** `app.remix.live` is the only provider host rendered in the lesson workspace frame. An initial HEAD request returned 200 without `X-Frame-Options` or a CSP header; this does not verify the browser sign-in flow. Microsoft Learn returned `X-Frame-Options: SAMEORIGIN`, so its course opens in a new tab. The browser sign-in and embed experience still needs manual review; all resources keep a new-tab fallback.
- **Accepted (2026-12-07):** Tutor retrieval is library-first. It should identify book title, author, chapter where a reviewed map supports it, and exact page numbers. The page link should open the member-authorized PDF at the referenced page when browser support allows.
- **Accepted (2026-12-09; deferred final phase):** Gemini is the primary tutor and response path. Tavily is optional supplementary retrieval only after the other approved phases, including Phase 8 and member-portal dashboard acceptance, are complete. A weak library match or learner struggle may prompt Sigma to recommend a web search, but the learner must explicitly trigger it. Each trigger may issue at most one basic search and return at most three short, cited results. Do not use Tavily for routine prompts, automatic retries, map, crawl, research or full-page retrieval. Add usage accounting and a server-side hard cap below the 1,000-credit free allowance, with a reserve margin; set the exact cap and any per-member limit before activation. When the cap is reached or usage cannot be checked, disable Tavily and continue with Gemini and the approved library.
- **Accepted (2026-12-07; reviewer authority clarified 2026-12-09):** Phase 6 may add a separate append-only practical-assessment attempt record while leaving `LearningProgress`, competency self-ratings, certificates and checkpoint attempts unchanged. Member submissions stay in `/learn/[section]/session/[lessonId]`; human review uses `/learn/assessments/review`. AI feedback is cited and advisory; an authorized human makes the final decision. Subject-specific task and rubric content, plus role-document data handling, remain to be approved.
- **Accepted (2026-12-07):** Practical competency assessment measures a member's fit and skill gaps for the role they currently serve in, to guide development and handover. It does not qualify the person for appointment, decide whether they remain in the role, or change their role, standing, access or self-rating. The profile is selected from the member's current role; evidence is compared with reviewed role-specific skills and observable benchmarks, and the system recommends suitable learning material and practice.
- **Accepted (2026-12-07; authority clarified 2026-12-09):** Assessments evaluate a member's development in their current role. For an executive member, either the President or Vice President may approve the assessment-led upskilling plan. For a subcommittee member, the executive responsible for that department approves it. For cross-department training, each involved executive approves unless authority has been formally delegated to one of them. AI recommendations remain advisory; the authorized human reviewer confirms the evidence-based gaps and learning plan.
- **Accepted (2026-12-07):** Assessment is adaptive to the actual duties, skills and applications specified for the member's current role in the role documents/contracts. CareerOS supplies the evidence-and-gap-analysis foundation; the employment-readiness purpose, labels and weights are not reused. The assessment agent is distinct from both the existing valuation workflow and the learning tutor.
- **Accepted (2026-12-09; future course-authoring scope):** Add an explicit way to delegate course approval/launch authority when course creation is available. The user will provide a repository that informs course creation later; finish the currently approved phases first. The existing portfolio-proposal “Delegate to deputy” action is limited to portfolio proposal approvals and does not authorize course creation or cross-department training. Reassess reuse only after inspecting the supplied course repository and its authorization needs.
- **Accepted and implemented (2026-12-07):** Each lesson displays a source-by-source study checklist. Members open the supplied course/reference, complete or read the relevant material, return, and mark that source covered. This is a user confirmation only; no external provider progress or completion is inferred. Coverage is private to the signed-in member and lesson, and independent of lesson completion and competency.
- **Initial workspace implementation (2026-12-07; superseded preference):** Adapted CareerOS `ApplyWorkspace` with a selectable source panel, iframe for the reviewed allowlist, and side/new-tab fallback for blocked providers. No frame policy is bypassed.
- **Historical remote-browser request (superseded behavior):** The user previously asked for an in-panel browser and approved investigating remote-browser streaming plus asking Hugging Face to permit the UJ Invest origin. Hugging Face returned `X-Frame-Options: DENY`; the user supplied `https://gimt-portfolio-app.vercel.app`, and the origin request was sent to `website@huggingface.co` on 2026-12-07. That provider request is still awaiting a reply. Browserless was researched but not selected; no service was created, purchased or deployed. The later accepted side-by-side behavior below is the current implementation direction.
- **Accepted side-by-side behavior (2026-12-07):** Selecting Open side-by-side opens the current source in the learner's normal browser profile and switches the app to a full-window learning view with Study, Practice, and Notes & Sigma AI tabs. The app requests right-side popup geometry as a convenience but explains that desktop snapping is user-controlled. Focus mode hides the global app navigation and duplicate source pane, uses the available browser width at all breakpoints, and has an explicit exit action. External sign-in persistence belongs to the course site and browser profile; the app never stores those credentials.
- **Accepted (2026-12-07):** Use the Community Voice course's agent-design patterns as guidance: provider configuration kept server-side, a typed output contract with validation, untrusted source text kept separate from agent instructions, durable human review, privacy-aware processing and labeled evaluation cases with regression checks. Reuse these patterns inside the existing Next.js/Mongoose architecture; do not port Community Voice's Python, LangGraph, SQLite, or Streamlit stack.
- **Proposed, pending approval:** Keep raw member role contracts in a restricted document area. Extract only role-relevant duties/skills with page or clause references into a versioned role profile; a relevant human role lead reviews that profile and its rubric before it can drive a practical assessment. The assessment agent receives the approved structured profile and the member's submitted evidence, not the full contract or unrelated personal/contract terms. Exact upload permissions, storage location and retention still need approval.
- **Tutor and future search limits:** maximum 3,000 input characters, 700 output tokens, a 20-second request deadline, and 10 tutor requests per member per hour. Gemini answers first after library retrieval. Tavily remains disabled until Phase 9; then it requires explicit learner action, allows one basic query and at most three short results per action, and must have usage accounting plus a hard cap below 1,000 credits with a reserve margin. Final numeric cap and any stricter per-member Tavily quota are Phase 9 gates. No automatic Tavily retries; if usage accounting is unavailable or the cap is reached, fail closed to Gemini and the library.
- **Source boundary:** Send Gemini only the active lesson, current learner question, selected authorized page passages and (when searched) short web snippets. Never send personal notes, committee handovers or complete books. Require citations to supplied sources and an explicit uncertainty/abstention when evidence does not support an answer. This reduces unsupported answers but cannot guarantee the model never uses pretrained knowledge.
- **Tavily key:** `TAVILY_API_KEY` is documented as an empty placeholder in `.env.example`, but no value is configured in `.env`, `.env.local` or the current process environment. Keep the web branch fail-closed until the owner configures a key; never expose it to a browser.
- **Sigma AI operations mode (updated 2026-12-09):** The authenticated, quota-limited assistant has a distinct mode selected by the portal. A member can choose any existing lesson in the Hackathon track, and the server validates that track/lesson pairing. Its context is the selected lesson and matching shared course-book passages; optional web results are general supplements, never evidence about UJ Invest decisions. It has no connection to live committee records, handover storage, role contracts or member assessment records. The assistant is instructed not to request or process private handovers, notes, contracts, credentials or assessment evidence. It must keep suggestions draft-only and must not claim any real event detail, owner, approval, budget or policy is confirmed. Do not describe this mode as an autonomous operator or a source of approved decisions.
- **Book storage/retrieval:** Use a distinct course-book model plus per-page passage records in the existing MongoDB/Mongoose database; keep handover documents separate. Use MongoDB text indexing first. Evaluate retrieval quality before proposing any vector-search change.
- **Book indexing recovery (2026-12-07):** If the upload is saved but its Inngest job cannot be queued, an admin can requeue a `queued` book. Failed books can be retried. Uploading or actively indexing books cannot be requeued through that control.
- **Feature switches (2026-12-07):** `LEARNING_TUTOR_ENABLED=false` disables the learning tutor without disabling existing Gemini features. `LEARNING_EMBEDS_ENABLED=false` disables in-app course frames and preserves external links. Production values remain unverified and must be configured by the deployment owner.
- **PDF indexing bounds (2026-12-07):** Course books are limited to 50 MB at upload, 1,200 PDF pages and 6 million extracted text characters during indexing. These limits keep administrator-supplied files within an explicit processing envelope; oversized documents are marked failed and can be replaced with a smaller or divided file.

Tavily's API supports a basic query, bounded `max_results`, and disabling raw-page content in the response; use those controls rather than retrieving full web pages ([Tavily Search API](https://docs.tavily.com/documentation/api-reference/endpoint/search)). The app's Vercel deployment also needs upload requests below the default function payload limit; use small chunked requests and the existing MongoDB/Inngest architecture rather than opting into a project-wide deployment setting ([Vercel Function limits](https://vercel.com/docs/functions/limitations), [large request-body beta](https://vercel.com/changelog/vercel-functions-now-support-request-bodies-up-to-20mib)).

## Phased delivery

Every phase is orchestrated by `$gmit-engineering-compass`: architecture/design before code, focused implementation, review against this plan, recovery after a failure, then update the recorded state. The master skill loads the phase-specific specialist skills listed below; combine them only where the phase requires it.

### Phase 0 — Baseline and decisions

**Skills:** `gmit-architecture`, then `gmit-review`

**Work**

- Re-read this plan, `AGENTS.md`, current Learn pages/actions/models, installed Next.js guides relevant to the planned route, and the CareerOS workspace source.
- Map existing authentication, server/client boundaries, data owners and route behavior. Confirm whether a lesson session route fits the current layout.
- Record accepted route, storage and tutor decisions. Keep the live API fail-closed until its server credential is configured; start with a narrow resource allowlist and review provider framing before expanding it.

**Acceptance gate**

- A short decision record lists accepted and deferred choices, and no proposed route or schema is treated as final without the required decision.
- No application code or deployment changes are made in this phase.

### Phase 1 — Curriculum and content specification

**Skills:** `gmit-architecture`, `gmit-web`

**Work**

- Define each track as modules, lessons, short steps, outcomes, prerequisites, estimated time, sources, a practice task and a checkpoint.
- Put substantive, source-attributed reading material, a worked example and a guided in-workspace exercise inside every lesson workspace; an external link is supplementary and does not count as lesson content.
- Replace vague card labels with correct technical terms and a plain-language explanation suitable for a first-time learner.
- Keep the existing Global Markets, Local Markets, Marketing and Treasury role pathways alongside shared technical tracks.
- Keep project context accurate: Community Voice is the AI/RAG capstone. BACISS remains an independent source of inspiration.

**Minimum curriculum outline**

- **AI agents:** (1) Agent/workflow fundamentals and task boundaries; (2) instructions, prompt design and structured outputs in Groq Console; (3) tool/function calling and bounded search with Tavily; (4) context, memory and RAG (source preparation, retrieval, grounded answer and citations); (5) permissions, human approval and failure handling; (6) tracing and evaluation with LangSmith; (7) Community Voice as the RAG capstone.
- **Cloud and deployment:** (1) Git fundamentals: commits, branches, pull requests and change history; (2) app configuration, secrets and container basics; (3) build/deploy from Git with Northflank; (4) registry, Azure Container Apps configuration, continuous deployment, scaling and revisions; (5) DigitalOcean App Platform from Git or an image; (6) CI/CD, logs, monitoring, cost, security, rollback and a deployment exercise.
- **Blockchain:** (1) Ledgers, keys, transactions, consensus and trade-offs; (2) EVM concepts and Avalanche's multi-chain/L1 architecture; (3) Avalanche L1 fundamentals; (4) Solidity contract structure and safety; (5) Remix for browser-based practice and Foundry for local testing; (6) RPC/API use, wallets and key safety; (7) a tested small contract/application exercise.
- **Market intelligence:** (1) Turn an investment question into a research plan; (2) macroeconomic analysis and market drivers; (3) industry structure and competitive analysis; (4) company business model, financial statements and forecast drivers; (5) DCF valuation and sensitivity; (6) dividend-discount valuation, Gordon growth and two-/three-stage models; (7) comparable-company analysis; (8) risks, catalysts, valuation range and recommendation; (9) equity research report.
- **Hackathon delivery:** Organizer training for the UJ Invest × Roostoo event: scope and challenge design, schedule/dependencies, team and mentor readiness, participant operations, judging rubric, demos, risk management and post-event handover. This is not a BACISS course or participant track.

Tool lessons must explain in simple terms what the named platform is for and then give a bounded task in that platform. The outline is a curriculum scope to validate with the relevant subject leads, not a claim that every listed tool already has an integration.

**Source review notes — 2026-12-06:** Official references checked for [Groq tool use](https://console.groq.com/docs/tool-use/overview), [Groq structured outputs](https://console.groq.com/docs/structured-outputs), [Tavily Search](https://docs.tavily.com/documentation/api-reference/introduction), [LangSmith observability](https://docs.smith.langchain.com/), [Git and GitHub](https://docs.github.com/en/get-started/using-git/about-git), [Northflank build and deploy](https://northflank.com/docs/v1/application/getting-started/build-and-deploy-your-code), [DigitalOcean App Platform](https://www.digitalocean.com/products/app-platform), [Microsoft Azure Container Apps](https://learn.microsoft.com/en-us/training/paths/deploy-cloud-native-applications-to-azure-container-apps/), and the linked [Avalanche Academy](https://build.avax.network/academy). The finance video links are topic searches, not endorsed videos; subject leads should select and review specific videos. Role pathways and hackathon exercises remain draft learning prompts and need review by the respective portfolio leads before being treated as assessed guidance.

**In-app lesson material — 2026-12-07:** Added source-attributed reading sections, worked examples and guided exercises to all 45 currently defined lesson workspaces across AI agents, cloud/deployment, blockchain, market intelligence, team skills/tools, hackathon delivery and support. The AI material maps the linked Hugging Face and BACISS curricula to the existing beginner-to-advanced lessons; the BACISS Community Voice remains a separate technical teaching project, not the UJ Invest × Roostoo Financial Futures Hackathon. Cloud and blockchain material follows the linked platform/course outlines. Market-intelligence model explanations cite Damodaran's valuation teaching materials; the supplied YouTube URLs are search pages, so no individual video is represented as reviewed. Organizer lessons rely on UJ Invest's own approved event proposal and private committee library. The public pages were read directly because Firecrawl is not available in the current tool catalog. Portfolio-lead review and Phase 8's full tab-by-tab source mapping remain outstanding.

**Acceptance gate**

- Every lesson has a distinct outcome and checkable exercise. A resource link alone is not counted as a lesson.
- Every lesson workspace contains in-app source-attributed material, a worked example, a guided activity and a concrete deliverable before its saved submission/checkpoint.
- Tool cards explain in plain language what Groq Console, Tavily, LangSmith, GitHub, Northflank, Azure, DigitalOcean, Avalanche, Remix or Foundry is used for in that lesson.
- Sources and any unverified lesson claims are recorded for review before publication inside the member area.

### Phase 2 — Learning state and progress rules

**Skills:** `gmit-architecture`, `gmit-implementation`, `gmit-review`

**Work**

- Reuse authenticated user IDs and the existing MongoDB/Mongoose learning models.
- Keep the existing manual lesson-status transition; checkpoint reflections are saved as unscored append-only attempts with idempotent submission IDs.
- Preserve the per-user/per-lesson progress record and unique key. Its optional `lastOpenedAt` field is used only to choose the most recently opened course for the dashboard; opening a course does not mark a lesson complete or score it.
- Keep assessment attempts and competency evidence distinct from the existing self-rating. Do not silently convert a certificate or AI estimate into a competency level.
- Store per-source coverage in its own owner-filtered record with a unique member/lesson/source key. The state is reversible and records only the learner's confirmation; it does not change the existing lesson status, competency, checkpoint or practical-assessment records.

**Tracking boundary**

- UJ Invest lesson steps and checkpoints can be tracked directly.
- Course and lesson route opens inside UJ Invest update `lastOpenedAt`; only the most recent open within 14 days selects the dashboard banner. Do not infer time spent from this timestamp or from an external website.
- YouTube playback events may be recorded through the official IFrame Player API when the video is embeddable. Watched time is evidence of viewing, not understanding.
- Third-party course completion is only automatic where the provider exposes a documented API and grants access. Otherwise show the course in-context when allowed, then require a checkpoint or learner confirmation. Do not claim cross-site tracking where no integration exists.

**Acceptance gate**

- Existing progress reads and writes remain on `LearningProgress` with the same user/lesson key and status semantics. `lastOpenedAt` is additive and must not affect completion status. A runtime compatibility check is still outstanding.
- The app distinguishes lesson completion, checkpoint results, video viewing, external-course confirmation, certificates, self-ratings and reviewed practical results.
- The lesson workspace presents every cited source with a clear instruction to complete/read the relevant material and return to mark it covered. A member can only see and change their own source-coverage state; a checkbox never implies that external activity was automatically verified.
- Authorization is enforced server-side for every read and write.

### Phase 3 — Lesson workspace and resource handling

**Skills:** `gmit-web`, `gmit-implementation`, `gmit-review`

**Work**

- Adapt CareerOS `ApplyWorkspace` to a learning task: keep the adjustable split workspace and Study/Practice/Notes & Sigma AI tabs, plus the source checklist and source selection.
- For a blocked source, open it as a top-level page in a separate window using the learner's normal browser profile. When that succeeds, switch the app into a focused view that fills its window with the lesson title, learning tabs and current lesson work; hide the app-wide header/navigation and the duplicate in-app source pane. Provide an explicit exit control. Keep a safe new-tab fallback if pop-ups are blocked.
- Request an initial right-side window size/position as a convenience, then explain the desktop's Snap controls. Do not claim that a web app can control or guarantee OS window snapping. The layout must use the full available app width when the learner resizes the snapped app below half the screen and remain readable down to narrow widths.
- Let the external site and browser profile manage login/session persistence. The app must not read or store external credentials or cookies, and must not promise that the course will keep the learner signed in; that depends on Hugging Face and the browser's session policy.
- No remote-browser service is needed for this accepted side-by-side design. Browserless or another hosted browser stays out of scope unless the user later asks for a truly in-panel remote browser and approves service, cost and privacy handling.
- The request for Hugging Face to permit the app origin was already sent to `website@huggingface.co`; its response is pending. A normal iframe remains subject to the provider's frame policy, with no header rewriting.
- Add previous/next lesson navigation and a visible route back to the track.

**Acceptance gate**

- A blocked or signed-out source never appears to have loaded successfully when it has not. Opening a blocked source launches the normal browser window and leaves the in-app lesson usable in focused view; a popup-block failure shows a clear new-tab recovery action.
- The focused learning view fills the app window, keeps lesson study/practice/notes/tutor usable, and responds to the width of a snapped or manually resized browser window without forcing horizontal overflow.
- Login persistence is provided only by the learner's normal browser profile and Hugging Face session; the app neither stores credentials nor claims to track external course activity.
- The viewer does not attempt to defeat CSP `frame-ancestors`, `X-Frame-Options`, provider SSO rules or browser privacy settings.
- Keyboard navigation, focus, headings, responsive layout and existing blue design tokens remain coherent.

### Phase 4 — Notes and supplementary library

**Skills:** `gmit-architecture`, `gmit-web`, `gmit-implementation`

**Work**

- Add an autosaving or explicitly saved personal notepad associated with the member and lesson, with visible save/error state.
- Keep lesson notes owner-only as approved. No sharing behavior is included.
- Add admin-curated course books as a distinct resource type from handover PDFs, with title, author, edition/publisher, course tags, access visibility and an administrator-reviewed chapter/page map.
- Extract PDF text page by page with `unpdf`, and store searchable page passages in a separate Mongoose model with a MongoDB text index. Keep exact PDF page numbers; display a chapter title only when the reviewed chapter map supports it.
- Keep book files and passage records inside the existing MongoDB architecture. Use bounded/chunked upload requests and the existing Inngest worker for assembly and indexing; do not add an external file store or a new queue.
- Keep handover documents out of tutor retrieval. Preserve their current access rules and routes.
- Curate official documentation, articles and videos with title, publisher, relevance and outbound URL; use these as supplementary resources.
- Link to an authenticated PDF viewer/download with a `#page=N` fragment so the member can open a book at a cited page where the browser supports it.

**Acceptance gate**

- A note is returned only to its owner unless sharing is deliberately designed and approved.
- Failure to save is visible; the interface never reports unsaved notes as saved.
- Book retrieval returns only member-visible course material and maps each passage to an exact page; chapter names appear only when backed by the reviewed map.
- Upload, extraction and indexing failures are visible and retryable; a handover document can never enter course retrieval.

### Phase 5 — Gemini learning agent (Sigma AI)

**Skills:** `gmit-architecture`, `gmit-implementation`, `gmit-review`

**Work**

- Add a server-side tutor endpoint/action following the existing Gemini integration; keep `GEMINI_API_KEY` private and respect existing model configuration, timeouts and quota.
- Search member-visible book passages first using the current lesson and learner question; cite title, author, chapter/page and provide a page-linked book URL.
- Include a bounded excerpt (8,000 characters maximum) of the selected lesson's in-app source-led material in the current-lesson evidence, so Sigma can answer questions about the theory shown in the workspace. Do not include personal notes or handover content.
- Use Gemini as the primary tutor after the library-first retrieval. If the library is weak or the learner is struggling, Gemini may recommend a web supplement; do not call Tavily automatically in Phase 5. The optional Tavily action is deferred to Phase 9 and requires an explicit learner trigger, with a server-side usage cap.
- Pass only the active lesson, current question, selected book passages and (when searched) short web snippets. Never include personal notes, committee handovers or full books.
- If the supplied sources do not support an answer, say so and ask what remains unclear instead of presenting an uncited guess as course content.
- Show this warning immediately above the prompt: “AI can make mistakes. Use it to support your learning, not as your only source. Check important claims against the course material and cited sources.”
- Name the member-facing learning agent **Sigma AI**. In the approved learning mode it provides explanations, hints, questions and source-aware clarification; it must not award competency or replace the practical assessment reviewer.
- Sigma AI also has a separately labeled operations-guidance mode, restricted to lessons in the existing Hackathon track and shared course books. A member chooses the lesson topic; the server validates it against that track. It may draft materials appropriate to the selected lesson, including briefs, challenge outlines, learning schedules, mentor guidance, judging rubrics, readiness checks, responsible-technology guidance and post-event review questions. It has no connection to live committee decisions, handover storage, contracts or member assessment records; it must not request or process private handovers, notes, contracts, credentials or assessment evidence. Every proposed operational action must be labeled as a draft for committee review.

**Acceptance gate**

- The key never appears in browser bundles, client requests or logs.
- Answers cite exact book pages/chapters or returned web results; unsupported claims are called out rather than presented as course facts.
- The 3,000-character input, 700-token output, 20-second timeout and 10-tutor-requests/member/hour limits are enforced server-side. Gemini remains primary. Tavily stays disabled through this phase and is not a Phase 5 acceptance requirement; its opt-in search, usage accounting and hard cap are gated by Phase 9.

### Phase 6 — Checkpoints, quizzes and practical assessment

**Skills:** `gmit-architecture`, `gmit-implementation`, `gmit-review`

**Work**

- Add short retrieval-practice questions at lesson checkpoints and store attempts/results separately from lesson status.
- Provide practical tasks with a subject-reviewed rubric, evidence requirements, partial-credit rules, feedback and retake path.
- Keep any AI-generated feedback advisory. A future AI assessor must cite evidence, report uncertainty, be calibrated against human-reviewed examples and require human approval before changing competency records.
- Use the Community Voice project as the completion project for RAG learning once its own scope and assessment rubric are reviewed.

**Current implementation boundary and approval needed**

- The existing lesson checkpoint remains an owner-only, append-only short-answer response with `not_assessed`; it is not a scored quiz or practical assessment. Objective quizzes and adaptive scoring remain outstanding.
- **Implemented (2026-12-07):** Add a separate append-only, text-only practical-attempt record while leaving `LearningProgress`, self-ratings, certificates and checkpoint attempts unchanged. A submitted attempt snapshots its lesson task text/version and the member's current role/department; edits are new attempts. This first capture is not yet linked to an approved competency or rubric, is not scored, and does not modify competency, role or auth data.
- **Implemented (2026-12-07):** Practical work is submitted in `/learn/[section]/session/[lessonId]`. The read-only `/learn/assessments/review` queue shows executive submissions to eligible President and Vice President reviewers, and subcommittee submissions to the department's executive portfolio head. The queue has no score or decision controls while role-specific criteria, rubrics and role-document data handling remain unapproved.
- **Approval boundary (accepted 2026-12-09):** Assessment review confirms a member's current-role skill gaps and proposed upskilling plan. Creating or publishing a new course is a separate workflow and is deferred until the user supplies the course-authoring repository; do not treat an assessment approval as automatic course publication.
- **Implemented (2026-12-07):** The practical-attempt prompt now snapshots each lesson's guided steps and concrete deliverable alongside the original assignment statement. The prompt version is `practice-v2`; earlier attempts remain attributable to `practice-v1` and are not rewritten.
- **Adaptive role profile:** Role documents/contracts supply the versioned requirements for the member's current appointment. A bounded extraction step proposes duties, skills, expected applications and observable outputs, each tied to its source page/clause. The appropriate role lead edits or approves the resulting profile and rubric. A changed document creates a new profile version; it does not rewrite prior attempts or silently change a live rubric.
- **Assessment agent:** Use a separate server-side agent with a typed, validated response contract. It compares only an approved role-profile version and its benchmark rubric with the member's current practical submission and relevant evidence. It returns per-criterion advisory levels, exact supporting evidence references, rationale, uncertainty and suggested learning/practice. It must not invent criteria or weights outside the approved profile, search the web for an evaluation, or write to `LearningCompetency` or role/auth records. If the source profile, evidence or model response is ambiguous or invalid, it abstains and sends the case to human review.
- **Evidence and adaptivity:** CareerOS's evidence-tier and weighted-gap principles are a foundation, not a fixed score copied into GMIT. Certificates can suggest relevant experience but cannot prove practical competence on their own. Each role profile defines its own observable criteria and evidence. Suggestions adapt to the confirmed gaps; assessment scoring remains criterion-based and versioned so members in different roles are not compared on one generic scale.
- **Separate tutor:** The tutor remains the learning assistant: it explains material and recommends cited library-first resources for confirmed or self-identified gaps. It does not score evidence, review contracts, decide proficiency or share assessment evidence with the assessment agent. The valuation workflow remains limited to financial analysis and is not reused as an assessor.
- **Privacy and evaluation pattern:** Do not send raw contracts, private notes or unnecessary identifiers to model providers or tracing/evaluation services. Keep role-document extraction, assessment prompts and observability scoped to the minimum approved role requirements and submitted evidence; do not trace raw sensitive inputs. Before release, calibrate the assessor on subject-lead-labeled examples, report per-criterion performance and uncertainty, preserve an accepted baseline, and require human review. No member contract or real member evidence goes into an external evaluation dataset by default.
- Subject-lead review is still required for role skill profiles, task prompts, benchmark examples, criterion anchors, evidence types, partial-credit rules, accessibility accommodations, retake/appeal process and Community Voice completion rubric. Results are developmental guidance for a current role and handover, never an appointment or role-standing gate.

**Community Voice pattern references (read 2026-12-07)**

- [Settings and model layer](https://agentic-ai-uj.vercel.app/module-01/part-1-settings) and [structured contract and triage agent](https://agentic-ai-uj.vercel.app/module-01/part-2-triage): keep provider configuration separate and validate typed model outputs; treat submitted source text as data, not instructions.
- [Human review](https://agentic-ai-uj.vercel.app/module-07/part-2-review): persist a reviewable result, pause at a human decision boundary, and store the review decision separately from the model suggestion.
- [Privacy filter](https://agentic-ai-uj.vercel.app/module-12/part-2-filter): minimize/redact sensitive text and avoid tracing raw inputs. Redaction reduces risk but is not anonymization.
- [Evaluation cases and baselines](https://agentic-ai-uj.vercel.app/module-16/part-2-evals): evaluate against labeled examples, inspect disagreements, measure safety criteria separately and guard against regressions. For Learn, use role-specific expert-reviewed examples and do not upload member evidence to third-party tracing by default.

**Acceptance gate**

- Every score maps to a visible question or rubric criterion.
- A practical submission is immutable after creation; the server derives its member, current role/department and task from the authenticated session and approved lesson content. Each resubmission has a new submission ID.
- A member sees only their own submission history; the review queue returns records only within the signed-in reviewer's assigned role scope.
- The current submission capture does not create a score, rubric outcome or competency/auth update.
- Any final assessment/upskilling decision is stored separately from Sigma AI's suggestion and applies the approved reviewer rule: either President or Vice President for an executive member, the responsible department executive for a subcommittee member, and every involved executive for cross-department training unless authority is formally delegated.
- Every role-specific criterion maps to an approved version of a role document and rubric; prior attempts retain the version they were assessed against.
- The assessor returns validated structured feedback with evidence references and uncertainty, and can abstain; only a human reviewer records the final review outcome.
- Contracts, private notes and sensitive evidence are excluded from prompts/traces/evaluation datasets unless a later, specific data-processing decision authorizes a narrowly defined use.
- The learning tutor, practical assessment agent and financial valuation workflow have separate responsibilities and data boundaries.
- A linear-regression certificate, model prediction or self-rating cannot imply demonstrated logistic-regression (or other) competence.
- Assessment results do not determine appointment, continued service, role access, member standing or opportunity access. They inform the member's current-role development plan and handover only.

### Phase 7 — Release, operations and future growth

**Skills:** `gmit-review`, `gmit-debugging` when a failure occurs, `gmit-production`, `gmit-cloud-deployment`

**Work**

- Review the complete feature against the phase gates, privacy, access control, mobile/keyboard use, existing learning data and failure handling.
- Confirm production configuration for Gemini/search, allowed embed domains, rate limits, database indexes, logging and user support.
- Confirm the Vercel Node.js runtime is at least 22, as required by the installed `unpdf` package used by the book indexer.
- Preserve the current production host unless the user explicitly requests a migration. Northflank, Azure and DigitalOcean are curriculum examples here, not approval to move the application.
- Create a rollback approach for application code and backward-compatible schema changes before a live release.
- Deploy only after the user explicitly asks for the live release; no production mutation is part of this plan-writing task.

**Release draft — 2026-12-07 (not a deployment approval)**

- Target remains the current Vercel application; no hosting migration is approved.
- Disable the tutor with `LEARNING_TUTOR_ENABLED=false` or embedded course views with `LEARNING_EMBEDS_ENABLED=false`. Member progress, notes and assessment records remain in the existing database.
- Roll back application behavior by returning the current host to the previous application release. The added learning collections are additive; do not drop them during code rollback. Verify the previous release tolerates any records written by the new code before enabling production writes.
- The production environment and rollback owner have not been inspected or named. Confirm Node.js 22+, `GEMINI_API_KEY`, optional `TAVILY_API_KEY`, Inngest registration, MongoDB index readiness, alerts and support owner before release.
- **Local runtime evidence (2026-12-09):** The installed `unpdf` package requires Node.js `>=22`. The repository has no root `vercel.json`, `.vercel/project.json` or `package.json` `engines.node` declaration, so the actual Vercel runtime remains unverified; deployment configuration was not changed.

**Acceptance gate**

- The release checklist, deployment target and rollback owner are recorded.
- No secrets, private notes, assessment evidence or unnecessary prompt contents are logged.
- The live rollout has a way to disable the tutor or provider embeds without losing recorded learning progress.

### Phase 8 — Source-led curriculum expansion, one tab at a time

**Start condition:** Begin only after the implementation and review gates in Phases 0–7 are complete. This phase does not authorize a production deployment; release still needs the user's explicit request.

**Skills:** `gmit-architecture`, `gmit-web`, `gmit-implementation`, `gmit-review`

**Work**

- Research each tab's supplied source links in separate, reviewable passes. Start with AI Agents, then Cloud & Deploy, Blockchain, and Market Intelligence/Hackathon as distinct curriculum passes.
- For AI Agents, map the Hugging Face Agents Course's actual units and the supplied Agentic AI at UJ/BACISS material onto the existing beginner-to-advanced outcomes. Preserve each source's unit/module structure as evidence; don't import its event or capstone as a UJ Invest hackathon.
- For subsequent tabs, map each supplied official platform/course link to the prerequisite knowledge, outcome and exercise it actually teaches. Don't add tools before the learner has the concepts needed to use them.
- Use Firecrawl to inspect the source units in detail when this phase starts. The current tool catalog did not expose Firecrawl; verify availability again then. If it remains unavailable, report that constraint and agree a substitute rather than claiming Firecrawl was used.
- Keep UJ Invest wording original and beginner-friendly. Record links and source-derived facts, distinguish official course content from supplementary resources, and have the relevant portfolio lead review the learning sequence.

**Acceptance gate**

- Each lesson maps to a specific source unit, prerequisite, outcome, exercise and checkpoint; gaps and duplicated basics are called out.
- Tool setup follows the foundational concepts it depends on. AI agent frameworks, cloud vendors, Avalanche APIs and other platforms are introduced only at the point their knowledge is needed.
- Curriculum changes are made one tab at a time after the source map for that tab is reviewed; no partner hackathon is conflated with BACISS.

## Additional member portal dashboard scope (approved 2026-12-08)

This dashboard addition runs alongside the learning-hub phases. It uses the existing signed-in `/learn` entry and current member-role model; it does not add departments or change lesson content.

- The Learn tab opens the member portal dashboard. Current non-market accounts in this application are society-wide `department: 'both'` members, administrators, and alumni; they should land on the same portal after sign-in. Global and Local Markets members keep their existing market dashboards.
- The UJ Invest × Roostoo Finance Futures Hackathon is the parent training course. Its course navigation belongs inside that course, and the other learning courses are presented as covered course cards associated with it.
- The top course banner shows the most recently opened course within the preceding 14 days. Record a per-user lesson `lastOpenedAt` timestamp in the existing learning-progress collection and resolve the lesson to its course; do not measure or claim time spent on external sites. If no course was opened in that window, show the parent hackathon course as the starting point.
- The supplied `desktop.png`, `sidebar.png`, `Frame 32.png` and `Frame 26.png` are the visual references. Use the complete desktop screenshot as the layout reference and small crops from its course artwork; do not ship the multi-megabyte SVG intermediates. Keep the original user files untouched.
- The portal dashboard must use the full available viewport width without a fixed maximum-width shell or a large unused right gutter. Scale the three-column composition for wide desktop screens, move the profile/network panel below the main content at tablet widths, and switch to a single-column layout with horizontally scrollable course cards on phones. Keep each card and the page itself inside the viewport at narrow widths.
- The dashboard presents Sigma AI as the same learning and operations guide already used in lesson workspaces. Learning mode follows the library-first lesson tutor. Operations mode lets members choose from the existing Hackathon course lessons; the server validates the lesson against that track. It uses shared course sources, labels advice as a draft, and cannot claim that any real committee action has been approved or process private handovers, contracts, notes or assessment evidence.
- Keep the existing global CSS and brand tokens unchanged for this addition. Use scoped component styling, the supplied dark portal composition, and the existing blue token for interactive accents.

### Phase 9 — Tavily supplementary search activation (deferred)

**Start condition:** Begin only after Phases 0–8 and the member-portal dashboard add-on have passed their written acceptance gates. Tavily CLI/OAuth setup for Codex does not satisfy or activate the application's Tavily integration.

**Work**

- Keep Gemini as Sigma AI's primary response path and the approved shared book library as the first retrieval source.
- Only after Gemini recommends a supplement may the learner explicitly trigger one basic Tavily query. Limit each trigger to one narrow query and at most three short results; do not automatically search on ordinary prompts or retry searches. Do not use map, crawl, research or full-page retrieval for tutoring.
- Add server-side usage accounting and a hard stop below the 1,000-credit free allowance, preserving a reserve margin. Decide the exact hard cap and any stricter member-level quota before activation. If usage cannot be checked or the cap is reached, fail closed and continue with Gemini plus the book library.
- Use the installed `tavily-sdk` skill and the application's existing server-side secret convention. Never reuse the CLI's OAuth credential in app code, expose a credential to the browser, or copy it into the repository.

**Acceptance gate**

- Normal learner questions are answered through Gemini and the library without any Tavily call.
- A Tavily request occurs only after an explicit learner action; it is limited to one basic search and three short results.
- Server-side accounting prevents use of the full free allowance, and unavailable accounting, quota exhaustion, provider errors and timeouts preserve the Gemini/library path.
- The configured cap, reserve and member-level quota are recorded before activation; a live request is verified through the application's tutor flow.

## Future course-authoring and delegated approval scope (approved concept; deferred)

- The user will provide a repository later that should guide how courses are added to the application. Do not start a separate course-authoring system before that repository is available; complete the outstanding approved phases first.
- When course creation is addressed, include a clearly scoped authority-delegation control for approval/launch. For a single department, the responsible executive owns approval. Cross-department training requires approval from each involved executive unless authority is formally delegated to one of them.
- Inspect the supplied repository and the existing portfolio-proposal delegation action before deciding whether any behavior can be reused. The current action delegates a portfolio proposal to that market's deputy only; it is not a general delegation mechanism.
- Do not infer the delegate's duration, revocation rules, allowed scope, or which officer may grant the delegation until the repository and current application policy have been reviewed.

## Phase status ledger

| Phase | Status | Blocking decision / evidence |
| --- | --- | --- |
| 0. Baseline and decisions | Complete | Route, checkpoint, private note and tutor behavior choices accepted; search key still missing |
| 1. Curriculum specification | In progress | In-app material, worked examples and guided exercises now cover all 45 current lessons; subject-lead review and Phase 8's detailed tab-by-tab source mapping remain pending |
| 2. Progress model | In progress | Lesson status and unique key remain unchanged; checkpoint attempts and per-source self-reported coverage use separate collections. Optional `lastOpenedAt` is added for the member portal's 14-day recent-course banner. An authenticated `/learn` request returned 200 through the progress/latest-open/colleague reads. A read-only inspection of the app-configured MongoDB database confirmed the expected unique indexes for progress, checkpoint attempts, source coverage, notes, assessment submissions and upload parts; book passage text/page indexes and upload/tutor-usage TTL indexes are also present. Earlier 2026-12-09 checks failed during Atlas selection; progress/source-coverage write-path compatibility remains pending. Local Node.js v25.2.1 meets `unpdf`'s >=22 requirement; production runtime remains unverified. |
| 3. Workspace and embeds | In progress | Responsive focused side-by-side view is implemented with no browser service; pop-up placement is best-effort and desktop snap remains manual. A read-only `app.remix.live` HEAD probe found no frame-blocking response header, but actual iframe/sign-in behavior is unverified. The lesson workspace `/learn/agents/session/agents-foundations` returned 200 in the signed-in local preview. Hugging Face origin request to `website@huggingface.co` is pending; browser/profile login persistence and snapped-width review remain. Screenshot preview could not initialize because the computer-use helper failed to write kernel assets. |
| 4. Notes and library | In progress | Owner-only notes, admin book upload, chunk storage in MongoDB/GridFS, bounded page/text extraction, catalog, PDF page links, and queued/failed indexing recovery are implemented and statically reviewed. Static review confirms completed uploads clear their TTL; a read-only live index inventory found the expected book, text-passage, upload-part and TTL indexes. Upload, indexing, TTL expiration and member-visible retrieval behavior remain unverified at runtime because no book workflow was exercised. |
| 5. Gemini learning agent (Sigma AI) | In progress | Tutor context now includes up to 8,000 characters of the selected lesson's in-app material, with Gemini primary and shared-book passages checked first. Operations guidance can use any existing Hackathon lesson and is marked draft-only. Tavily remains disabled through Phase 8 and member-portal acceptance; CLI OAuth does not activate app search. Runtime review remains pending. |
| 6. Assessments | In progress | Append-only practical submissions and a read-only role-scoped review queue are implemented. Reviewer authority is defined: either President or Vice President for an executive member's upskilling plan; the responsible department executive for a subcommittee member; all involved executives for cross-department training unless authority is formally delegated. Objective quizzes and adaptive scoring remain outstanding pending role-document access/storage/retention and model-processing rules, plus subject-lead review of role profiles/tasks/rubrics. |
| 7. Release and operations | In progress | Earlier local lint, typecheck and build checks passed on Node.js v25.2.1; they were not rerun in this turn. The user-stopped production preview was replaced with a fresh Next.js 16.2.12 development server on port 3000. `/`, `/sign-in`, and authenticated `/learn` returned 200; a warm sign-in request took 527 ms; portal artwork, logo and optimized card/banner assets returned 200; a signed-out `/learn` request redirected to `/sign-in` (307). The dev server connected to MongoDB. The actual Vercel runtime/config, production environment, rollout owner and rollback steps remain unverified; no deployment was made. No authenticated screenshot was captured. |
| 8. Source-led curriculum expansion | Blocked by phase gates/tool availability | Start only after Phases 0–7 and portal acceptance. No Firecrawl CLI or MCP tool is available in this session; the plan requires agreeing a substitute rather than claiming Firecrawl scraping was performed. |
| Member portal dashboard add-on | In progress | `/learn` uses the supplied PNG design as its visual reference, interactive course cards and a 14-day most-recently-opened banner. Sigma AI has learning and selectable Hackathon-course operations modes. Current non-market roles land there and course opens use the existing progress collection. Desktop column sizing and tablet/phone breakpoints fill the source layout; `/member-portal/*` public art is excluded from the auth proxy because its redirects broke Next image optimization. A fresh development server is running from updated source at `http://localhost:3000`; the signed-in dashboard and lesson workspace returned 200 and portal image requests returned 200. Banner loading and responsive `sizes` were adjusted after Next.js diagnostics; the browser helper failed to start, so screenshot-based desktop/tablet/phone review remains outstanding. |
| 9. Tavily supplementary search activation | Deferred by user sequencing | Start only after Phases 0–8 and the member-portal dashboard acceptance gate. Gemini stays primary; Tavily requires explicit learner action, one basic query and at most three short results, usage accounting, and a hard cap below 1,000 free credits with a reserve. Final numeric cap and member-level quota remain to be set before activation. |

Update this ledger and this plan when a decision changes. Do not implement a later phase by silently assuming a blocking decision.
