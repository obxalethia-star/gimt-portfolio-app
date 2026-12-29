import { LEARNING_MATERIAL, type LearningMaterial } from '@/lib/learning/material';

export type LearningLesson = {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  outcomes: string[];
  practicalOutput?: string;
  sourceName: string;
  sourceUrl: string;
  verifiedOn: string;
};

export type LearningGuide = {
  moduleTitle: string;
  prerequisites: string[];
  steps: string[];
  practiceTask: string;
  checkpointQuestion: string;
};

export type LearningWorkspaceGuide = LearningGuide & { material: LearningMaterial };

export type LearningTrack = {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  summary: string;
  lessons: LearningLesson[];
};

const checkedOn = '2026-12-05';
const source = (name: string, url: string) => ({ sourceName: name, sourceUrl: url, verifiedOn: checkedOn });

export const LEARN_NAV = [
  { href: '/learn', label: 'Overview', group: 'Start' },
  { href: '/learn/agents', label: 'AI agents', group: 'Tracks' },
  { href: '/learn/cloud', label: 'Cloud & deploy', group: 'Tracks' },
  { href: '/learn/blockchain', label: 'Blockchain', group: 'Tracks' },
  { href: '/learn/intelligence', label: 'Market intelligence', group: 'Tracks' },
  { href: '/learn/toolbox', label: 'Team skills & tools', group: 'Practice' },
  { href: '/learn/hackathon', label: 'Hackathon delivery', group: 'Hackathon' },
  { href: '/learn/library', label: 'Library', group: 'People' },
  { href: '/learn/committee', label: 'Committee & handover', group: 'People' },
  { href: '/learn/support', label: 'Support', group: 'Help' },
] as const;

export const LEARNING_TRACKS: Record<string, LearningTrack> = {
  agents: {
    id: 'agents', label: 'AI agents', eyebrow: 'TRACK 01 / AGENTIC AI', title: 'Build agents you can explain.',
    summary: 'Learn how to give an AI tool a clear job, let it use approved information, and have a person check important answers before they are used.',
    lessons: [
      { id: 'agents-foundations', title: 'Agentic AI foundations: models, tools and workflows', minutes: 30, summary: 'Understand how an AI model, application code and optional tools work together. An agent is a designed workflow; the model does not control every part of the application by itself.', outcomes: ['Distinguish a model response from a tool action', 'Draw the steps in a small agent workflow'], ...source('Groq Docs · Tool Use Overview', 'https://console.groq.com/docs/tool-use/overview') },
      { id: 'agents-settings', title: 'Task framing: goals, boundaries and success criteria', minutes: 25, summary: 'Write down the job, permitted information, actions the agent must not take and a result a person can check. Groq Console is where you can try model prompts and inspect responses; it is not the policy boundary for a production application.', outcomes: ['State a measurable task and a non-goal', 'Keep provider credentials out of source control'], ...source('Groq Console', 'https://console.groq.com/') },
      { id: 'agents-structured-output', title: 'Structured outputs and schema validation', minutes: 35, summary: 'Ask a model for named fields, then validate the response in your application. Structured formatting makes answers easier to inspect; it does not prove the content is true.', outcomes: ['Define a small response schema', 'Handle missing, unsupported or invalid fields'], ...source('Groq Docs · Structured Outputs', 'https://console.groq.com/docs/structured-outputs') },
      { id: 'agents-tools', title: 'Tool calling and bounded web search', minutes: 40, summary: 'A model can request a tool call, but your application decides whether to run it and validates its arguments. Tavily is a search service for retrieving web results; keep the query focused and inspect the returned sources.', outcomes: ['Describe the tool input and output', 'Explain where a person must review the result'], ...source('Tavily', 'https://app.tavily.com/') },
      { id: 'agents-retrieval', title: 'Retrieval-augmented generation: retrieve, ground and cite', minutes: 45, summary: 'Prepare approved documents, retrieve relevant passages for a question, and ask a model to answer from those passages with source references. RAG can reduce unsupported answers, but retrieved material can still be incomplete or wrong.', outcomes: ['Separate retrieval from generation', 'Show source, freshness and limitations beside an answer'], ...source('Tavily', 'https://app.tavily.com/') },
      { id: 'agents-human-review', title: 'Permissions, human approval and failure handling', minutes: 35, summary: 'Give the workflow only the access it needs, require a person to approve consequential actions, and define what happens when a tool times out or returns poor evidence.', outcomes: ['Identify actions that must pause for approval', 'Describe a safe response to missing or failed tool results'], ...source('Groq Docs · Tool Use Overview', 'https://console.groq.com/docs/tool-use/overview') },
      { id: 'agents-evaluation', title: 'Tracing and evaluating agent workflows', minutes: 40, summary: 'LangSmith records traces of application runs and supports evaluation workflows. Compare representative inputs against a written rubric so changes can be reviewed instead of judged from one impressive answer.', outcomes: ['Create a small evaluation set', 'Compare runs against clear acceptance criteria'], ...source('LangSmith', 'https://smith.langchain.com/') },
    ],
  },
  cloud: {
    id: 'cloud', label: 'Cloud & deploy', eyebrow: 'TRACK 02 / CLOUD', title: 'Ship a service and keep it healthy.',
    summary: 'Learn what a website or app needs to run online, how to publish a test version, and how to check that it is working.',
    lessons: [
      { id: 'cloud-git', title: 'Git version control: commits, branches and pull requests', minutes: 35, summary: 'Git records changes to source code. A branch gives you a separate line of work, and a pull request lets teammates review a proposed change before it is merged.', outcomes: ['Explain what a commit and branch record', 'Describe how a pull request supports review'], ...source('GitHub Docs · About Git', 'https://docs.github.com/en/get-started/using-git/about-git') },
      { id: 'cloud-container-basics', title: 'Application containers and cloud components', minutes: 30, summary: 'Map an application, database, persistent storage, domain and deployment environment. A container packages an application and its runtime; it does not replace a database or guarantee that data survives a restart.', outcomes: ['Draw the service boundaries', 'Distinguish persistent state from a disposable container'], ...source('Microsoft Learn · Azure Container Apps', 'https://learn.microsoft.com/en-us/training/paths/deploy-cloud-native-applications-to-azure-container-apps/') },
      { id: 'cloud-storage', title: 'Environment variables, secrets and persistent data', minutes: 30, summary: 'Decide which files or records must survive a restart, and keep credentials in the platform’s protected settings rather than in source code or screenshots.', outcomes: ['List state that must survive a restart', 'Use variable names in documentation and never publish values'], ...source('Northflank', 'https://app.northflank.com/') },
      { id: 'cloud-northflank', title: 'Deploy from Git with Northflank', minutes: 40, summary: 'Northflank connects a source repository to managed build and deployment workflows. Follow the build status, inspect the release and verify the deployed URL before sharing a prototype.', outcomes: ['Connect source to a deployment service', 'Verify the running version after a release'], ...source('Northflank', 'https://app.northflank.com/') },
      { id: 'cloud-azure', title: 'Deploy and scale an Azure Container App', minutes: 50, summary: 'Follow the Microsoft Learn path through Azure Container Registry, Container Apps configuration, continuous deployment, revisions and scaling. The published learning path is intermediate, so learners should first understand basic cloud and container terms.', outcomes: ['Describe the container deployment steps', 'Choose a basic scaling signal and explain its trade-off'], ...source('Microsoft Learn · Azure Container Apps', 'https://learn.microsoft.com/en-us/training/paths/deploy-cloud-native-applications-to-azure-container-apps/') },
      { id: 'cloud-digitalocean', title: 'Deploy a web service with DigitalOcean App Platform', minutes: 40, summary: 'Use DigitalOcean App Platform as a managed option for building and running a web service from source or a container image. Compare its build, configuration and runtime settings with the Northflank workflow.', outcomes: ['Describe the input needed to create an app deployment', 'Compare where build and runtime settings are managed'], ...source('DigitalOcean App Platform', 'https://www.digitalocean.com/products/app-platform') },
      { id: 'cloud-release-checks', title: 'CI/CD, logs, health checks and rollback', minutes: 35, summary: 'Review a repeatable build-and-release flow, check logs and health signals, and decide how to restore a previous working version when a release fails.', outcomes: ['Identify the checks needed before a release', 'Name the first recovery action if a deployment fails'], ...source('Northflank', 'https://app.northflank.com/') },
    ],
  },
  blockchain: {
    id: 'blockchain', label: 'Blockchain', eyebrow: 'TRACK 03 / AVALANCHE & SOLIDITY', title: 'From networks to smart contracts.',
    summary: 'Learn how shared digital records work, what Avalanche networks are, and how to try a simple smart contract safely.',
    lessons: [
      { id: 'blockchain-fundamentals', title: 'Blockchain fundamentals: transactions and consensus', minutes: 60, summary: 'Build a working vocabulary for blocks, payments, signatures, consensus, token economics and virtual machines. Compare distributed records with conventional databases and note their different operating costs.', outcomes: ['Explain how consensus orders transactions', 'Compare a public ledger with a conventional database'], ...source('Avalanche Academy · Blockchain Fundamentals', 'https://build.avax.network/academy/blockchain/blockchain-fundamentals') },
      { id: 'avalanche-fundamentals', title: 'Avalanche fundamentals: consensus, networks and L1s', minutes: 60, summary: 'Explore Avalanche consensus, multi-chain architecture, Layer 1 networks and virtual machines. The official course recommends some blockchain familiarity; use the previous fundamentals lesson first if these ideas are new.', outcomes: ['Describe an Avalanche L1 at a high level', 'Identify a use case and its operational assumptions'], ...source('Avalanche Academy · Avalanche Fundamentals', 'https://build.avax.network/academy/avalanche-l1/avalanche-fundamentals') },
      { id: 'blockchain-evm', title: 'Ethereum Virtual Machine and contract execution', minutes: 35, summary: 'Learn how an EVM-compatible chain executes smart-contract bytecode and updates shared state when a transaction is accepted.', outcomes: ['Describe the EVM’s role in contract execution', 'Trace a simple transaction from request to state change'], ...source('Avalanche Academy', 'https://build.avax.network/academy') },
      { id: 'solidity-foundry', title: 'Solidity contracts and Foundry testing', minutes: 60, summary: 'Use Solidity to express contract rules and Foundry to compile, test and interact with contracts. This course expects basic programming and Web3 familiarity; take the fundamentals lessons first.', outcomes: ['Write a minimal contract', 'Test expected and rejected behaviour'], ...source('Avalanche Academy · Solidity and Foundry', 'https://build.avax.network/academy/blockchain/solidity-foundry') },
      { id: 'remix-practice', title: 'Prototype a Solidity contract in Remix', minutes: 35, summary: 'Remix is a browser-based development environment for writing and compiling Solidity. Use a local virtual environment for practice; do not connect a wallet holding real assets.', outcomes: ['Compile a contract and read compiler output', 'Avoid putting private keys or valuable assets into a learning exercise'], ...source('Remix IDE', 'https://app.remix.live/') },
      { id: 'avalanche-apis', title: 'RPC endpoints and Avalanche APIs', minutes: 25, summary: 'An RPC endpoint is a network address that lets an application request blockchain data or submit a transaction. Compare API options and record the chain, provider limits and data source used.', outcomes: ['Choose an endpoint for a stated chain and environment', 'Plan for rate limits and data provenance'], ...source('Avalanche Support · Available APIs', 'https://support.avax.network/en/articles/6159007-what-apis-are-available-on-avalanche') },
      { id: 'blockchain-wallet-safety', title: 'Wallets, signatures and key safety', minutes: 30, summary: 'A wallet manages keys that authorize actions; a signature proves control of a key for a particular message or transaction. Separate test accounts from valuable assets and never share a seed phrase.', outcomes: ['Explain the difference between an address and its private key', 'Identify safe and unsafe signing requests'], ...source('Avalanche Academy · Blockchain Fundamentals', 'https://build.avax.network/academy/blockchain/blockchain-fundamentals') },
    ],
  },
  intelligence: {
    id: 'intelligence', label: 'Market intelligence', eyebrow: 'TRACK 04 / AUTOMATION & ANALYSIS', title: 'Turn market information into a useful brief.',
    summary: 'Learn to find reliable information about markets and companies, check where it came from, and use it to write a clear research brief.',
    lessons: [
      { id: 'intel-question', title: 'Start with a useful research question', minutes: 20, summary: 'Define the market question, decision window and intended reader before collecting sources.', outcomes: ['State a question that can be investigated', 'Record what would change your view'], ...source('Tavily', 'https://app.tavily.com/') },
      { id: 'intel-data-quality', title: 'Check source quality and freshness', minutes: 30, summary: 'Keep the publisher, publication date and retrieval date with each item; treat stale or broken sources as unknown.', outcomes: ['Trace claims to original sources', 'Flag evidence gaps instead of filling them with a model guess'], ...source('Tavily', 'https://app.tavily.com/') },
      { id: 'intel-macro', title: 'Macroeconomic analysis and market drivers', minutes: 40, summary: 'Connect growth, inflation, interest rates, exchange rates and policy decisions to the markets or companies being studied. State the time period and explain which links are evidence versus an interpretation.', outcomes: ['Identify macro variables relevant to a stated question', 'Explain a plausible transmission path without claiming certainty'], ...source('Global and local markets roadmap', '/learn/toolbox') },
      { id: 'intel-industry', title: 'Industry structure and competitive analysis', minutes: 40, summary: 'Map the industry, customers, suppliers, competitors, substitutes and regulation. Use the structure to explain what may affect pricing power and returns.', outcomes: ['Identify the main participants and competitive pressures', 'Support an industry claim with a source'], ...source('Global and local markets roadmap', '/learn/toolbox') },
      { id: 'intel-company', title: 'Company analysis and financial statements', minutes: 45, summary: 'Describe how a company earns money, then connect its income statement, balance sheet and cash-flow statement. Separate reported facts from your forecast assumptions.', outcomes: ['Explain the company’s business model', 'Identify financial drivers that need forecasting'], ...source('Global and local markets roadmap', '/learn/toolbox') },
      { id: 'intel-dcf', title: 'Discounted cash flow valuation and sensitivity', minutes: 50, summary: 'Forecast cash flows, choose and explain a discount rate, estimate terminal value and test how assumptions change the valuation range.', outcomes: ['Build a traceable DCF outline', 'Show how a key assumption changes the result'], ...source('YouTube · DCF topic search', 'https://www.youtube.com/results?search_query=discounted+cash+flow+valuation+fundamentals') },
      { id: 'intel-dividend', title: 'Dividend discount models: Gordon growth and stages', minutes: 45, summary: 'Compare the constant-growth Gordon model with two-stage and three-stage dividend discount models. Check that the growth and required-return assumptions make the calculation meaningful.', outcomes: ['Select a dividend model that fits the stated scenario', 'Explain why the required return must exceed constant growth'], ...source('YouTube · Dividend discount model topic search', 'https://www.youtube.com/results?search_query=Gordon+growth+two+stage+three+stage+dividend+discount+model') },
      { id: 'intel-comps', title: 'Comparable company analysis', minutes: 45, summary: 'Select a defensible peer group, calculate and compare valuation multiples, and explain differences in growth, risk, accounting or business mix.', outcomes: ['Give a reason for including or excluding a peer', 'Explain what a selected valuation multiple does and does not show'], ...source('YouTube · Comparable company analysis topic search', 'https://www.youtube.com/results?search_query=comparable+company+analysis+valuation+fundamentals') },
      { id: 'intel-risk', title: 'Investment risks, catalysts and recommendation', minutes: 35, summary: 'List the events that could change the thesis, distinguish risks from catalysts and connect each item to the valuation range and decision horizon.', outcomes: ['State risks and catalysts that could change the view', 'Connect the recommendation to evidence and a valuation range'], ...source('Global and local markets roadmap', '/learn/toolbox') },
      { id: 'intel-automation', title: 'Design a reviewed briefing workflow', minutes: 40, summary: 'Break a briefing flow into collection, filtering, summarisation, human review and delivery steps.', outcomes: ['Draw the workflow and failure points', 'Keep an approval step before distribution'], ...source('LangSmith', 'https://smith.langchain.com/') },
      { id: 'intel-investment-note', title: 'Compile an evidence-led equity research report', minutes: 45, summary: 'Bring the macro view, industry analysis, company financials, valuation, risks and recommendation into a concise report. Label facts, assumptions and judgement so a reviewer can follow the reasoning.', outcomes: ['Separate facts, assumptions and judgement', 'State valuation range, risks and key catalysts'], ...source('Global and local markets roadmap', '/learn/toolbox') },
    ],
  },
  toolbox: {
    id: 'toolbox', label: 'Team skills & tools', eyebrow: 'PRACTICE / ROLE SKILLS', title: 'Build a skills plan for your role.',
    summary: 'Choose skills for your team role, rate how confident you feel with each one, and use the suggestions to decide what to practise next. The ratings are your own, not an AI verdict.',
    lessons: [
      { id: 'toolbox-accounts', title: 'Set up your working accounts', minutes: 25, summary: 'Keep project accounts separate, use multi-factor authentication where available and store keys only in the approved environment settings.', outcomes: ['Name the accounts needed for a project', 'Never commit keys or tokens to a repository'], ...source('Northflank', 'https://app.northflank.com/') },
      { id: 'toolbox-research', title: 'Choose tools for research', minutes: 25, summary: 'Match a question to a data source, spreadsheet or notebook, version control and a review process.', outcomes: ['Record source and date for each data set', 'Keep calculations reproducible'], ...source('Tavily', 'https://app.tavily.com/') },
      { id: 'toolbox-writing', title: 'Draft and review a clear explanation', minutes: 20, summary: 'Use writing aids to improve clarity, then check every fact, source and claim yourself.', outcomes: ['Identify unsupported claims', 'Keep the final work in your own words'], ...source('QuillBot · AI text generator', 'https://quillbot.com/ai-writing-tools/ai-text-generator') },
    ],
  },
  hackathon: {
    id: 'hackathon', label: 'Hackathon delivery', eyebrow: 'UJ INVEST × ROOSTOO / COMMITTEE TRAINING', title: 'Prepare to deliver Finance Futures.',
    summary: 'A private planning guide for the UJ Invest members organising the proposed Finance Futures Hackathon with Roostoo. It helps the team plan the event and prepare mentors; it is not a course for hackathon participants.',
    lessons: [
      { id: 'event-scope', title: 'Turn the proposal into an event brief', minutes: 35, summary: 'Translate the current proposal documents into a shared purpose, audience, scope and success measures. Keep confirmed decisions separate from open questions.', outcomes: ['State the event purpose and intended audience', 'Assign an owner to each unresolved decision'], practicalOutput: 'Committee output: a one-page event brief with agreed goals, boundaries and open decisions.', ...source('Private committee library', '/learn/library') },
      { id: 'event-challenges', title: 'Shape the challenge areas', minutes: 40, summary: 'Turn the Finance Futures theme into clear problem briefs. Define what each challenge asks teams to investigate, what evidence they should bring and which constraints matter.', outcomes: ['Write a question teams can answer within the event', 'Check that requirements are fair and achievable'], practicalOutput: 'Committee output: draft challenge briefs with entry requirements, expected evidence and review questions.', ...source('Private committee library', '/learn/library') },
      { id: 'event-learning', title: 'Sequence the workshop and learning journey', minutes: 40, summary: 'Design a progression from orientation, through guided practice, to an applied build. Set prerequisites and give every session a clear activity and review point.', outcomes: ['Sequence sessions around what participants need next', 'Connect each session to a challenge deliverable'], practicalOutput: 'Committee output: a programme map with pre-work, workshop activities and the transition into challenge work.', ...source('Private committee library', '/learn/library') },
      { id: 'event-mentors', title: 'Prepare mentors to guide without taking over', minutes: 30, summary: 'Set expectations for mentor coverage, office hours, feedback, escalation and the boundary between guidance and doing work for a team.', outcomes: ['Match mentor expertise to challenge areas', 'Give mentors a consistent way to record blockers and referrals'], practicalOutput: 'Committee output: a mentor briefing and a coverage plan for approval.', ...source('Private committee library', '/learn/library') },
      { id: 'event-assessment', title: 'Build a transparent judging process', minutes: 40, summary: 'Define how judges will review problem framing, evidence, financial reasoning, technical choices, responsible use of data and communication. Calibrate the rubric before the event.', outcomes: ['Describe observable evidence for each criterion', 'Plan how to handle conflicts and score differences'], practicalOutput: 'Committee output: a draft rubric, score sheet and judge calibration exercise.', ...source('Private committee library', '/learn/library') },
      { id: 'event-readiness', title: 'Coordinate people, platforms and event operations', minutes: 40, summary: 'Map owners, dependencies and readiness checks for accounts, tools, communications, budget, venue or online setup, and event-day support. Mark proposed items until approved.', outcomes: ['Assign a responsible owner and deadline to each dependency', 'Name a fallback for critical tools and services'], practicalOutput: 'Committee output: a work-back plan, responsibility map and event-day run sheet.', ...source('Private committee library', '/learn/library') },
      { id: 'event-standards', title: 'Set responsible technology and data standards', minutes: 30, summary: 'Write clear expectations for AI assistance, source attribution, confidential information, credentials, intellectual property and team ownership of submitted work.', outcomes: ['Explain what teams must disclose', 'Provide a safe route to report a data or security concern'], practicalOutput: 'Committee output: participant guidance and a review checklist for submissions.', ...source('Private committee library', '/learn/library') },
      { id: 'event-review', title: 'Close out the event and hand over learning', minutes: 30, summary: 'Compare delivery with the agreed goals, gather participant and mentor feedback, record partner follow-ups and leave a usable record for the next committee.', outcomes: ['Capture results, incidents and lessons while they are fresh', 'Assign owners and due dates to follow-up actions'], practicalOutput: 'Committee output: a post-event review and a handover pack for the incoming cohort.', ...source('Private committee library', '/learn/library') },
    ],
  },
  support: {
    id: 'support', label: 'Support', eyebrow: 'HELP / MEMBER SUPPORT', title: 'Find help and keep moving.',
    summary: 'Use the society contact, current support channels and basic troubleshooting notes for the tools referenced in the programme.',
    lessons: [
      { id: 'support-account', title: 'Account or sign-in help', minutes: 10, summary: 'If you cannot access a member route, check your account email and use the society contact page for support.', outcomes: ['Describe the page and error you reached', 'Do not share your password or API keys in a support request'], ...source('UJ Invest contact', '/contact') },
      { id: 'support-security', title: 'Keep credentials private', minutes: 15, summary: 'Treat API keys, access tokens and account recovery codes as secrets; rotate them if exposed and notify the responsible administrator.', outcomes: ['Spot a credential in a screenshot or commit', 'Use a secure settings store instead of chat or code'], ...source('Northflank', 'https://app.northflank.com/') },
    ],
  },
};

export const ALL_LESSONS = Object.values(LEARNING_TRACKS).flatMap((track) => track.lessons);
export const LESSON_IDS = new Set(ALL_LESSONS.map((lesson) => lesson.id));

const lessonGuide = (
  moduleTitle: string,
  prerequisites: string[],
  steps: string[],
  practiceTask: string,
  checkpointQuestion: string
): LearningGuide => ({ moduleTitle, prerequisites, steps, practiceTask, checkpointQuestion });

export const LEARNING_GUIDES: Record<string, LearningGuide> = {
  'agents-foundations': lessonGuide('Agent and workflow fundamentals', [], ['Separate the model, application rules, tools and human reviewer in a simple diagram.', 'Trace one request from input through the model and any tool call to the final response.'], 'Draw a three to five step workflow for answering a member question, and mark which step must be checked by a person.', 'Which parts of the workflow are controlled by application code rather than by the model prompt?'),
  'agents-settings': lessonGuide('Task framing and boundaries', ['Agent and workflow fundamentals'], ['Describe the user need in one sentence and state what the agent must not do.', 'Choose allowed inputs, tools, a measurable result and a person who can review it.'], 'Write a short task contract with a goal, two boundaries and one observable success check.', 'What evidence would show that the agent completed the task correctly?'),
  'agents-structured-output': lessonGuide('Structured outputs and validation', ['Task framing and boundaries'], ['Choose the fields a reviewer needs and define their types and allowed values.', 'Validate the returned data in application code and handle missing or malformed fields.'], 'Draft a small response schema for a sourced company fact, including the claim, source URL and publication date.', 'Why can a schema-valid answer still be factually wrong?'),
  'agents-tools': lessonGuide('Tool calling and search', ['Agent and workflow fundamentals'], ['Specify a search tool with a narrow input and a predictable output.', 'Review the query and returned sources before passing them to a model or user.'], 'Write one bounded Tavily search task and list two checks before its results are used in a member briefing.', 'Does a model request to call a tool mean the application must execute it?'),
  'agents-retrieval': lessonGuide('Retrieval-augmented generation', ['Agent and workflow fundamentals'], ['Prepare approved documents and preserve their title, owner and update date.', 'Retrieve relevant passages, answer only from those passages and show their sources.'], 'Sketch a RAG flow for a committee handover question and note how the app should respond when no useful passage is found.', 'What should the system say when the retrieved material does not support an answer?'),
  'agents-human-review': lessonGuide('Permissions, approvals and failure handling', ['Task framing and boundaries'], ['Grant each tool only the access its task needs and separate read actions from consequential actions.', 'Define a safe fallback for timeouts, empty results, conflicting evidence and actions needing approval.'], 'Create a two-column table of actions an agent may perform automatically and actions requiring a named human approver.', 'Which failure should stop the workflow instead of producing a confident answer?'),
  'agents-evaluation': lessonGuide('Tracing and evaluation', ['Agent and workflow fundamentals'], ['Record the input, model version, tool request, tool result and final output needed to understand a run.', 'Compare a small set of representative cases against a written rubric and review failures.'], 'Write three evaluation examples: a normal request, a missing-source request and a conflicting-source request.', 'Why is one successful demo insufficient evidence that an agent is reliable?'),
  'cloud-git': lessonGuide('Version control with Git and GitHub', [], ['Save a focused change as a commit and describe it with a clear message.', 'Use a branch and pull request so another person can review changes before they are merged.'], 'Create a sample change log for a deployment exercise and identify what belongs in a pull request description.', 'How does a branch help a team review a change without changing the main version immediately?'),
  'cloud-container-basics': lessonGuide('Application components and containers', ['Version control with Git and GitHub'], ['List the app, database, file storage, domain and runtime components a service needs.', 'Mark which data must survive a container replacement and which files can be rebuilt.'], 'Draw a basic web application deployment and label the component that owns each piece of persistent data.', 'Why should a container not be treated as the only copy of important data?'),
  'cloud-storage': lessonGuide('Configuration, secrets and persistent storage', ['Application components and containers'], ['Separate public configuration from credentials and identify the platform setting that owns each value.', 'Identify data that must persist, then describe a backup and restore check.'], 'Prepare an example environment-variable list using placeholder names only; do not include secret values.', 'Where should a production API key be stored, and what should happen if it is exposed?'),
  'cloud-northflank': lessonGuide('Deploying from Git with Northflank', ['Version control with Git and GitHub', 'Application components and containers'], ['Connect a repository and choose the build and runtime settings needed for a small app.', 'Review build output, deployment status and the resulting URL; record the deployed commit.'], 'Create a deployment checklist that confirms the source branch, build result, environment settings and live URL.', 'How can you tell which source change is running in the deployed environment?'),
  'cloud-azure': lessonGuide('Azure Container Apps deployment', ['Application components and containers', 'Configuration, secrets and persistent storage'], ['Follow the Azure learning path through a container registry and app configuration.', 'Inspect a revision, deployment health and a basic scale rule before changing live traffic.'], 'Write down the resources and prerequisites required by the Microsoft Learn guided project before starting it.', 'What should be checked before routing users to a new container app revision?'),
  'cloud-digitalocean': lessonGuide('DigitalOcean App Platform deployment', ['Version control with Git and GitHub', 'Application components and containers'], ['Choose whether the app will build from source or run from a container image.', 'Record where build, runtime, scaling and secret settings are managed.'], 'Compare a Northflank and DigitalOcean deployment using the same repository: list the configuration each platform asks you to supply.', 'Which settings belong to the app and which are specific to its hosting platform?'),
  'cloud-release-checks': lessonGuide('Continuous delivery and operating a release', ['Deploying from Git with Northflank'], ['Check the build result, health signal and logs before announcing a release.', 'Write a rollback or recovery action and identify who owns it.'], 'Create a release checklist for a demo app with a healthy-state signal, one log check and a rollback decision.', 'What observation would make you stop a release and restore the previous version?'),
  'blockchain-fundamentals': lessonGuide('Distributed ledgers and consensus', [], ['Trace a payment through a transaction, signature, ordering and confirmation.', 'Compare the trust, performance and operating assumptions of a public ledger and a central database.'], 'Explain a simple payment in a diagram and label where signatures and consensus are used.', 'What problem does consensus solve when many computers maintain a shared ledger?'),
  'avalanche-fundamentals': lessonGuide('Avalanche consensus and Layer 1 architecture', ['Distributed ledgers and consensus'], ['Review Avalanche consensus and multi-chain concepts in the official course.', 'Describe what a dedicated L1 changes for an application and what operating responsibilities remain.'], 'Write a short use case for an Avalanche L1 and list one benefit, one trade-off and one open assumption.', 'What does an application-specific L1 change, and what does it not remove the need to manage?'),
  'blockchain-evm': lessonGuide('EVM execution and state changes', ['Distributed ledgers and consensus'], ['Identify the transaction data and contract code involved in a call.', 'Trace how execution can update shared state and consume network resources.'], 'Draw how a user action reaches an EVM contract and label the transaction, code and resulting state change.', 'Why does a smart-contract call need a transaction on the chain to change state?'),
  'solidity-foundry': lessonGuide('Solidity development and Foundry tests', ['Distributed ledgers and consensus', 'Basic programming concepts'], ['Read the contract state, functions and access rules before making a change.', 'Compile and write tests for both expected behavior and rejected behavior.'], 'Complete a small Foundry exercise that tests one valid input and one invalid input; keep deployment on a local or test environment.', 'What does a passing unit test demonstrate, and what does it leave unproven?'),
  'remix-practice': lessonGuide('Browser-based Solidity practice in Remix', ['Basic Solidity syntax'], ['Open the Solidity compiler and read any compiler warnings before interacting with the contract.', 'Use Remix’s local virtual environment for an isolated practice transaction.'], 'Compile a minimal contract and record the compiler version, one successful call and one rejected call.', 'Why should a beginner use a local virtual environment rather than a wallet with valuable assets?'),
  'avalanche-apis': lessonGuide('RPC endpoints and blockchain data APIs', ['Distributed ledgers and consensus'], ['Record the chain, environment and provider behind an endpoint.', 'Compare read requests with transaction submission and note rate limits or missing data.'], 'Choose an endpoint for a fictional read-only Avalanche exercise and record the chain ID, provider and known limits.', 'Why should a report identify which endpoint and chain supplied its data?'),
  'blockchain-wallet-safety': lessonGuide('Wallets, signatures and key safety', ['Distributed ledgers and consensus'], ['Distinguish a public address, a private key and a seed phrase.', 'Review what a wallet prompt asks you to sign before approving it.'], 'Mark up three sample wallet prompts as safe to inspect, suspicious or requiring clarification; never use real credentials.', 'What authority can someone gain if they obtain a wallet seed phrase?'),
  'intel-question': lessonGuide('Research framing', [], ['Name the decision, audience and time horizon the research should support.', 'Write down what evidence would strengthen or weaken the initial view.'], 'Turn a broad investment idea into one question that can be answered with dated evidence.', 'What new evidence would cause you to reconsider the starting view?'),
  'intel-data-quality': lessonGuide('Evidence quality and freshness', ['Research framing'], ['Record who published each source, when it was published and when it was accessed.', 'Follow important claims to an original filing, data release or other primary source.'], 'Create a source log for three claims and mark any claim that lacks an original source or a usable date.', 'How should an analyst handle a claim whose source is stale, unavailable or indirect?'),
  'intel-macro': lessonGuide('Macroeconomic analysis', ['Research framing', 'Evidence quality and freshness'], ['Select relevant growth, inflation, rate, currency or policy indicators for the question.', 'Explain a plausible path from each indicator to the market or company, with the period and source stated.'], 'Write a one-page macro note with two indicators, their latest source dates and a clearly labeled interpretation.', 'Which part of a macro view is sourced data and which part is your interpretation?'),
  'intel-industry': lessonGuide('Industry and competitive analysis', ['Research framing', 'Evidence quality and freshness'], ['Map customers, suppliers, competitors, substitutes and regulation.', 'Assess pricing power and returns using evidence rather than a list of company slogans.'], 'Create a five-part industry map and identify the strongest source supporting one competitive claim.', 'Which industry force could most change the durability of a company’s returns?'),
  'intel-company': lessonGuide('Company fundamentals and financial statements', ['Evidence quality and freshness'], ['Describe how the company earns revenue and which costs or assets matter most.', 'Connect the income statement, balance sheet and cash-flow statement before selecting forecast drivers.'], 'Build a short driver table with reported values, source dates and assumptions for the next forecast period.', 'Which financial statement link would you check before treating reported earnings as cash generation?'),
  'intel-dcf': lessonGuide('Discounted cash flow valuation', ['Company fundamentals and financial statements'], ['Forecast cash flows and state the assumptions used to estimate the discount rate and terminal value.', 'Run a sensitivity table so the reader can see which assumptions move the valuation range.'], 'Prepare a DCF skeleton with labeled inputs and show the valuation change under one higher and one lower assumption.', 'Why should a DCF be presented as a range with assumptions rather than a single certain value?'),
  'intel-dividend': lessonGuide('Dividend discount valuation', ['Company fundamentals and financial statements'], ['Compare constant-growth, two-stage and three-stage dividend assumptions.', 'Check the required return and growth relationship and explain when a dividend model is unsuitable.'], 'Choose a model for a fictional company, list its dividend and growth assumptions, and explain why the other model shapes fit less well.', 'What condition must hold for the constant-growth Gordon model’s denominator to remain meaningful?'),
  'intel-comps': lessonGuide('Comparable company valuation', ['Company fundamentals and financial statements'], ['Choose peers with comparable business exposure and explain exclusions.', 'Calculate a consistent multiple and account for differences that make the comparison less direct.'], 'Prepare a small peer table with two comparability notes and one limitation for the selected valuation multiple.', 'What makes a peer comparison misleading even when the companies share an industry label?'),
  'intel-risk': lessonGuide('Risks, catalysts and investment recommendation', ['Company analysis and valuation'], ['Separate downside risks from events that could change the market’s view.', 'Tie each item to the thesis, valuation range, time horizon and evidence that would confirm it.'], 'Draft a recommendation summary with a valuation range, two risks, one catalyst and a condition that would invalidate the thesis.', 'How should an analyst describe a recommendation when the evidence is mixed?'),
  'intel-automation': lessonGuide('Research workflow and review controls', ['Research framing'], ['Map collection, filtering, summarisation, analyst review and delivery as separate steps.', 'Set a human check and a failure path before a brief is shared.'], 'Draw a reviewed research workflow and mark where source links and approval status are stored.', 'Which step must happen before a generated summary is distributed as research?'),
  'intel-investment-note': lessonGuide('Equity research reporting', ['Macroeconomic analysis', 'Industry and competitive analysis', 'Company fundamentals and financial statements', 'Valuation and risk analysis'], ['Organize the report around the investment question, evidence, assumptions, valuation and recommendation.', 'Add source dates, risks, catalysts, a valuation range and disclosures so a reviewer can reconstruct the reasoning.'], 'Create a report outline with an executive summary, thesis, analysis, valuation, risks, catalysts and recommendation.', 'Can a reviewer trace the recommendation back to evidence and explicit assumptions?'),
  'toolbox-accounts': lessonGuide('Role setup and account security', [], ['List the work accounts and approved collaboration tools required for your role.', 'Enable available account protections and keep credentials in the approved secrets manager.'], 'Make a role-based setup checklist that names accounts but contains no passwords, tokens or recovery codes.', 'Which information should never appear in a handover document or screenshot?'),
  'toolbox-research': lessonGuide('Research tool selection and reproducibility', [], ['Choose the source, spreadsheet or notebook that fits the question and record its provenance.', 'Keep assumptions, calculations and review steps reproducible by another member.'], 'Create a source-and-calculation log for a small research task, including retrieval date and owner.', 'What would another analyst need to reproduce the result?'),
  'toolbox-writing': lessonGuide('Clear writing and claim review', [], ['Draft a short explanation for its intended audience and separate facts from conclusions.', 'Check each claim against a source and rewrite unsupported language in your own words.'], 'Review a short AI-assisted paragraph and annotate unsupported claims, missing sources and unclear terms.', 'What must happen before an AI-assisted paragraph is shared as a factual explanation?'),
  'event-scope': lessonGuide('Event purpose and scope', [], ['Separate confirmed decisions from proposals and unresolved questions in the event brief.', 'Define the intended audience, boundaries and a small number of measurable success signals.'], 'Draft a one-page event brief with goals, exclusions, owners and open decisions.', 'Which unresolved decision needs an owner before the schedule can be treated as final?'),
  'event-challenges': lessonGuide('Challenge design', ['Event purpose and scope'], ['Turn the event theme into a question a team can investigate in the available time.', 'State expected evidence, constraints and a fair way to compare different approaches.'], 'Draft a challenge brief with its audience, question, inputs, deliverable and judging evidence.', 'Could a team understand what to deliver without relying on unstated organizer assumptions?'),
  'event-learning': lessonGuide('Workshop and learning sequence', ['Challenge design'], ['Order the sessions from orientation through guided practice to applied work.', 'Give each session a prerequisite, activity and transition into the next deliverable.'], 'Create a programme map with pre-work, session activities, owners and a check for learner understanding.', 'What evidence should a learner produce before moving from instruction to the build?'),
  'event-mentors': lessonGuide('Mentor readiness and escalation', ['Challenge design'], ['Match mentor coverage to challenge topics and publish when help is available.', 'Give mentors a consistent way to record blockers and refer decisions they cannot make.'], 'Write a mentor briefing with coverage hours, feedback boundaries and an escalation contact.', 'How can a mentor unblock a team without taking ownership of the team’s work?'),
  'event-assessment': lessonGuide('Judging criteria and calibration', ['Challenge design'], ['Describe observable evidence for each score instead of relying on vague impressions.', 'Calibrate judges on a sample submission and define how conflicts or score differences are handled.'], 'Draft a judging rubric with criteria, scoring anchors, conflict disclosures and reviewer notes.', 'Would two judges understand what evidence earns the same score?'),
  'event-readiness': lessonGuide('Event operations and dependencies', ['Event purpose and scope'], ['Assign each venue, platform, communication, budget and support dependency an owner and due date.', 'Name a fallback for critical tools and create an event-day run sheet.'], 'Build a readiness table with owner, deadline, evidence of completion and fallback.', 'Which dependency could stop the event, and who owns its contingency?'),
  'event-standards': lessonGuide('Participant data and technology standards', ['Event purpose and scope'], ['Set rules for source attribution, AI assistance, confidential data, credentials and intellectual property.', 'Give participants a clear reporting route and explain how organizers will respond.'], 'Prepare a participant checklist that states allowed AI support, disclosure expectations and data restrictions.', 'What must a team disclose when AI or third-party data contributed to its work?'),
  'event-review': lessonGuide('Event evaluation and committee handover', ['Event purpose and scope'], ['Compare delivery with the agreed goals and collect feedback from participants, mentors and judges.', 'Record incidents, partner follow-ups, lessons and assigned next steps in the handover pack.'], 'Create a post-event review outline with evidence, owners and due dates for follow-up.', 'What information would the incoming committee need to continue this work without repeating avoidable mistakes?'),
  'support-account': lessonGuide('Account and sign-in support', [], ['Record the page, time and non-sensitive error text that appeared.', 'Use the approved support contact and never send passwords, API keys or recovery codes.'], 'Write a safe support request for a fictional sign-in issue with enough detail to reproduce the problem.', 'Which details help support staff without exposing private account information?'),
  'support-security': lessonGuide('Credential protection and incident response', [], ['Recognize passwords, tokens, keys and recovery codes as credentials that must stay private.', 'If a credential is exposed, use the provider’s revocation or rotation process and notify the account owner.'], 'Create a short response checklist for a leaked test API key without including any real credential.', 'Why is deleting a leaked key from the latest file version not enough on its own?'),
};

export function getLearningGuide(lessonId: string): LearningWorkspaceGuide | undefined {
  const guide = LEARNING_GUIDES[lessonId];
  const material = LEARNING_MATERIAL[lessonId];
  if (!guide || !material) return undefined;
  return { ...guide, material };
}

// Increment when the practical-task text or its meaning changes so stored attempts retain their prompt version.
export const LEARNING_PRACTICAL_TASK_VERSION = 'practice-v2';

export function getLearningPracticalTask(lessonId: string) {
  const lesson = ALL_LESSONS.find((item) => item.id === lessonId);
  const guide = getLearningGuide(lessonId);
  if (!lesson || !guide) return undefined;
  const exercise = guide.material.exercise;
  return {
    version: LEARNING_PRACTICAL_TASK_VERSION,
    prompt: [
      'Assignment: ' + (lesson.practicalOutput ?? guide.practiceTask),
      exercise.title,
      exercise.introduction,
      ...exercise.steps.map((step, index) => `${index + 1}. ${step}`),
      'Expected deliverable: ' + exercise.deliverable,
    ].join('\n\n'),
  };
}

export function getLearningCheckpointId(lessonId: string): string | undefined {
  if (!LEARNING_GUIDES[lessonId]) return undefined;
  // Increment the suffix when the checkpoint question changes so old responses remain attributable.
  return lessonId + ':reflection-v1';
}

export type PathwaySkill = { key: string; title: string; description: string; target: number; resourceName: string; resourceUrl: string };
export type RolePathway = { id: string; name: string; audience: string; summary: string; skills: PathwaySkill[] };

const youtubeSearch = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
const forageUrl = 'https://www.theforage.com/';

export const ROLE_PATHWAYS: RolePathway[] = [
  {
    id: 'markets', name: 'Global & local markets', audience: 'Global Markets · Local Markets · Portfolio teams', summary: 'Move from the economic backdrop to a supported investment recommendation and equity research report.',
    skills: [
      { key: 'markets-macro', title: 'Macroeconomic analysis', description: 'Translate rates, inflation, currencies and growth into a market view.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('macroeconomic analysis for equity research') },
      { key: 'markets-industry', title: 'Industry and company analysis', description: 'Assess competitive forces, business models, management and financial statements.', target: 3, resourceName: 'Forage virtual experiences', resourceUrl: forageUrl },
      { key: 'markets-dcf', title: 'DCF and Gordon growth valuation', description: 'Build a discounted cash flow and a constant-growth dividend model with defensible assumptions.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('discounted cash flow DCF Gordon growth model tutorial') },
      { key: 'markets-multistage', title: 'Multi-stage dividend valuation', description: 'Compare one-stage, two-stage and three-stage dividend discount models.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('two stage three stage dividend discount model valuation') },
      { key: 'markets-comps', title: 'Comparable company analysis', description: 'Select peers, normalise multiples and explain why the comparison is useful.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('comparable company analysis valuation tutorial') },
      { key: 'markets-report', title: 'Recommendation and equity research report', description: 'Present a valuation range, recommendation, catalysts, risks and disclosures.', target: 3, resourceName: 'Forage virtual experiences', resourceUrl: forageUrl },
    ],
  },
  {
    id: 'marketing', name: 'Marketing', audience: 'Marketing executive · Marketing subcommittee', summary: 'Plan digital campaigns, communicate the society’s work and assess what reaches the intended audience.',
    skills: [
      { key: 'marketing-seo', title: 'Search engine optimisation', description: 'Improve page structure, search intent, metadata and useful content.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('SEO fundamentals for student organisation website') },
      { key: 'marketing-meta', title: 'Meta Ads and paid campaigns', description: 'Define an audience, objective, budget guardrails and success measure before launching ads.', target: 2, resourceName: 'Meta Blueprint', resourceUrl: 'https://www.facebook.com/business/learn' },
      { key: 'marketing-ppc', title: 'PPC and paid media', description: 'Understand paid search, bidding, landing pages and cost-per-result metrics.', target: 2, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('pay per click advertising fundamentals') },
      { key: 'marketing-organic', title: 'Organic and social media management', description: 'Create a content calendar, keep brand voice consistent and review engagement responsibly.', target: 3, resourceName: 'Forage virtual experiences', resourceUrl: forageUrl },
      { key: 'marketing-design', title: 'Graphic design and marketing psychology', description: 'Use hierarchy, contrast, audience insight and ethical persuasion in campaign assets.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('graphic design visual hierarchy marketing psychology fundamentals') },
    ],
  },
  {
    id: 'treasury', name: 'Treasury', audience: 'Treasurer · Treasury subcommittee', summary: 'Build practical budget and management-accounting skills for a student society.',
    skills: [
      { key: 'treasury-management', title: 'Management accounting', description: 'Use internal accounting information to support planning and control.', target: 3, resourceName: 'Forage virtual experiences', resourceUrl: forageUrl },
      { key: 'treasury-costing', title: 'Cost accounting', description: 'Classify direct, indirect, fixed and variable costs and explain allocation choices.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('management accounting cost accounting fundamentals') },
      { key: 'treasury-budget', title: 'Department budgets', description: 'Gather assumptions from portfolio teams and build clear, reviewable departmental budgets.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('departmental budgeting master budget tutorial') },
      { key: 'treasury-cvp', title: 'Cost-volume-profit analysis', description: 'Calculate contribution, break-even points and scenario sensitivity.', target: 3, resourceName: 'YouTube topic search', resourceUrl: youtubeSearch('cost volume profit analysis break even contribution') },
      { key: 'treasury-master', title: 'Master budget and reporting', description: 'Bring operating and cash plans together and compare actuals with the approved budget.', target: 3, resourceName: 'Forage virtual experiences', resourceUrl: forageUrl },
    ],
  },
];

export const COMPETENCY_SCALE = [
  { value: 1, title: 'Aware', description: 'I can explain the basic terms.' },
  { value: 2, title: 'Learning', description: 'I can complete a guided example.' },
  { value: 3, title: 'Applying', description: 'I can do a practical task with light review.' },
  { value: 4, title: 'Independent', description: 'I can deliver and review the work independently.' },
  { value: 5, title: 'Can mentor', description: 'I can explain, challenge and guide someone else.' },
] as const;

export const FLASHCARDS = [
  { question: 'What does a discount rate represent in a DCF?', answer: 'The required return used to translate forecast future cash flows into present value. Its risk and capital assumptions should be stated.' },
  { question: 'What is the key assumption in a Gordon growth model?', answer: 'Dividends grow at a constant rate forever, and the required return must exceed that growth rate.' },
  { question: 'Why use an out-of-sample period in a back-test?', answer: 'It checks whether a strategy still behaves on data that was not used to fit or tune it.' },
  { question: 'What does a tool call add to an AI agent?', answer: 'A bounded action with defined inputs and outputs, such as a search or calculation. The action and result should be reviewable.' },
  { question: 'What is contribution margin?', answer: 'Sales less variable costs. It shows how much is available to cover fixed costs and then contribute to profit.' },
];
