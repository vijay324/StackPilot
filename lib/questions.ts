import { evaluateCondition } from "@/lib/engine/profile";
import type {
  Answers,
  Question,
  QuestionWalk,
  SectionId,
  WizardProgress,
} from "@/lib/types";
import { SECTION_IDS } from "@/lib/types";

export const QUESTIONS_START_ID = "product";

export const QUESTIONS: Question[] = [
  {
    id: "product",
    section: "what",
    kind: "single",
    prompt: "What are you building?",
    helper:
      "An e-commerce store, a SaaS product, a marketing site, an enterprise tool — pick the closest match. We’ll only ask what still changes the stack.",
    options: [
      {
        id: "website",
        label: "A marketing site or landing page",
        description: "Public pages — brochure, blog, docs, or a campaign.",
      },
      {
        id: "webapp",
        label: "A SaaS product or signed-in web app",
        description: "Accounts, dashboards, billing, portals.",
      },
      {
        id: "store",
        label: "An online store",
        description: "Catalog, cart, and checkout.",
      },
      {
        id: "internal",
        label: "An internal or enterprise tool",
        description: "Admin, ops, or company-only software.",
      },
      {
        id: "mobile",
        label: "A mobile app",
        description: "iOS, Android, or both.",
      },
      {
        id: "web-mobile",
        label: "The same product on web and mobile",
        description: "Browser plus iPhone/Android.",
      },
      {
        id: "desktop",
        label: "A desktop app",
        description: "Software people install on Windows, Mac, or Linux.",
      },
      {
        id: "api",
        label: "An API or backend only",
        description: "Other apps will call this. No product UI yet.",
      },
      {
        id: "realtime",
        label: "Realtime collaboration or chat",
        description: "Live docs, rooms, presence, or messaging.",
      },
      {
        id: "analytics",
        label: "A data or analytics platform",
        description: "Pipelines, warehouses, or reporting.",
      },
      {
        id: "ai",
        label: "An AI-powered product",
        description:
          "The main value is generating, searching, or chatting with models.",
      },
    ],
  },
  {
    id: "role",
    section: "who",
    kind: "single",
    prompt: "And you’ll be…",
    helper: "This only changes how technical the later questions get.",
    options: [
      {
        id: "founder",
        label: "Steering the product, not writing most of the code",
        description: "You have the idea. Someone else may implement it.",
      },
      {
        id: "developer",
        label: "Building it yourself",
        description: "You’ll implement the first version.",
      },
      {
        id: "lead",
        label: "Choosing architecture for a team",
        description: "You decide the stack; others ship it.",
      },
    ],
  },
  {
    id: "team",
    section: "who",
    kind: "single",
    prompt: "Who’s shipping version one?",
    options: [
      {
        id: "solo-learning",
        label: "Just me, still learning",
        description: "Prefer a path that’s hard to get stuck on.",
      },
      {
        id: "solo-experienced",
        label: "Just me, and I’ve shipped before",
      },
      {
        id: "small",
        label: "A small team (2–5)",
      },
      {
        id: "large",
        label: "A larger team (6+)",
      },
      {
        id: "agency",
        label: "An agency or contractor",
      },
    ],
  },
  {
    id: "languages",
    section: "who",
    kind: "multi",
    minSelections: 1,
    prompt: "What does the team already write fluently?",
    promptTechnical: "Which languages should bias the stack?",
    helper:
      "We’ll lean toward these so you are not learning a language and a product at once. “No preference” is fine.",
    showWhen: { questionId: "role", anyOf: ["developer", "lead"] },
    options: [
      { id: "typescript", label: "TypeScript / JavaScript" },
      { id: "python", label: "Python" },
      { id: "go", label: "Go" },
      { id: "java", label: "Java / Kotlin" },
      { id: "csharp", label: "C# / .NET" },
      { id: "ruby", label: "Ruby" },
      { id: "php", label: "PHP" },
      { id: "rust", label: "Rust" },
      { id: "swift", label: "Swift" },
      { id: "dart", label: "Dart" },
      { id: "elixir", label: "Elixir" },
      { id: "none", label: "No preference", exclusive: true },
    ],
  },
  {
    id: "platforms",
    section: "what",
    kind: "multi",
    minSelections: 1,
    prompt: "Which devices are required for version one?",
    helper: "Only what you must ship. Everything else can wait.",
    showWhen: {
      questionId: "product",
      anyOf: ["mobile", "web-mobile", "desktop"],
    },
    options: [
      { id: "ios", label: "iPhone / iPad" },
      { id: "android", label: "Android" },
      { id: "windows", label: "Windows" },
      { id: "macos", label: "macOS" },
      { id: "linux", label: "Linux" },
      { id: "browser", label: "Web browser" },
    ],
  },
  {
    id: "nativeDepth",
    section: "what",
    kind: "single",
    prompt: "How much does it need the actual device?",
    promptTechnical: "How much native platform surface do you need?",
    helper:
      "This is the shared-codebase vs native-app fork. Stay honest — “heavy” is Bluetooth, AR, or high-FPS graphics, not a camera button.",
    showWhen: {
      questionId: "product",
      anyOf: ["mobile", "web-mobile", "desktop"],
    },
    options: [
      {
        id: "standard",
        label: "Standard screens and forms",
        description: "Lists, accounts, settings — typical app UI.",
      },
      {
        id: "device",
        label: "Camera, maps, or push notifications",
        description: "Common device features, not exotic hardware.",
      },
      {
        id: "heavy",
        label: "Deep device features",
        description:
          "Bluetooth, AR, background processing, or high-FPS graphics.",
      },
    ],
  },
  {
    id: "auth",
    section: "what",
    kind: "single",
    prompt: "Do people sign in?",
    helper: "This decides whether you need a user table, sessions, and auth.",
    options: [
      { id: "none", label: "No accounts — it’s public or anonymous" },
      { id: "email", label: "Email and password" },
      { id: "social", label: "Social login (Google, Apple, GitHub…)" },
      { id: "passwordless", label: "Magic links or passkeys" },
      { id: "sso", label: "Enterprise SSO (SAML, Okta)" },
    ],
  },
  {
    id: "webKind",
    section: "what",
    kind: "single",
    prompt: "Is it mostly public pages, or a signed-in app?",
    helper:
      "You already told us the product type — this only matters when both shapes are on the table.",
    showWhen: {
      questionId: "product",
      anyOf: ["webapp", "web-mobile", "store", "ai"],
    },
    options: [
      { id: "public", label: "Mostly public content" },
      { id: "logged-in", label: "Mostly a signed-in app" },
      { id: "both", label: "A public site plus a signed-in app" },
      {
        id: "editor",
        label: "An editor — canvas, documents, or dense UI",
      },
    ],
  },
  {
    id: "seo",
    section: "what",
    kind: "single",
    prompt: "Do these pages need to show up on Google?",
    promptTechnical: "How important is server-rendered, crawlable HTML?",
    showWhen: {
      any: [
        { questionId: "product", anyOf: ["website", "store"] },
        { questionId: "webKind", anyOf: ["public", "both"] },
      ],
    },
    options: [
      { id: "must", label: "Must be found on Google" },
      { id: "nice", label: "Nice to have" },
      { id: "none", label: "Not needed — it lives behind a login" },
    ],
  },
  {
    id: "realtime",
    section: "what",
    kind: "single",
    prompt: "Do people need to see updates as they happen?",
    helper:
      "Chat, live dashboards, co-editing — not a page that refreshes. Skip this if ordinary forms are enough.",
    showWhen: {
      not: {
        questionId: "product",
        anyOf: ["realtime", "website", "analytics"],
      },
    },
    options: [
      { id: "none", label: "No — ordinary pages and forms are enough" },
      { id: "notify", label: "Notifications only (email, push, badges)" },
      {
        id: "live",
        label: "Live-updating screens",
        description: "Feeds, dashboards, presence indicators.",
      },
      {
        id: "collab",
        label: "Collaborative editing or chat",
      },
      {
        id: "multiplayer",
        label: "Low-latency multiplayer, audio, or video",
      },
    ],
  },
  {
    id: "offline",
    section: "what",
    kind: "single",
    prompt: "Must it work without a network connection?",
    showWhen: {
      any: [
        { questionId: "product", anyOf: ["mobile", "web-mobile", "desktop"] },
        { questionId: "webKind", anyOf: ["editor"] },
      ],
    },
    options: [
      { id: "sync", label: "Must work offline and sync later" },
      { id: "readonly", label: "Read-only offline is enough" },
      { id: "online", label: "Always online is fine" },
    ],
  },
  {
    id: "media",
    section: "what",
    kind: "single",
    prompt: "Will people upload files?",
    showWhen: {
      not: { questionId: "product", anyOf: ["website", "analytics", "api"] },
    },
    options: [
      { id: "none", label: "No uploads" },
      { id: "docs", label: "Images and documents" },
      { id: "video", label: "Video or large files" },
    ],
  },
  {
    id: "ai",
    section: "what",
    kind: "single",
    prompt: "Is AI actually part of the product?",
    helper: "Skip this unless models are in the v1 value, not a later add-on.",
    showWhen: {
      not: { questionId: "product", anyOf: ["website", "store"] },
    },
    options: [
      { id: "none", label: "No" },
      {
        id: "api",
        label: "We call an AI API",
        description: "OpenAI, Gemini, Anthropic, or similar.",
      },
      {
        id: "rag",
        label: "Search or chat over our own documents",
        description: "RAG — answers that cite your files.",
      },
      {
        id: "train",
        label: "We train or host our own models",
      },
    ],
  },
  {
    id: "payments",
    section: "integrations",
    kind: "single",
    prompt: "Do you take money in version one?",
    showWhen: {
      questionId: "product",
      anyOf: [
        "webapp",
        "web-mobile",
        "store",
        "mobile",
        "ai",
        "desktop",
        "realtime",
      ],
    },
    options: [
      { id: "none", label: "Not yet" },
      { id: "once", label: "One-time payments" },
      { id: "subscriptions", label: "Subscriptions" },
      { id: "marketplace", label: "Marketplace payouts" },
      { id: "iap", label: "In-app purchases (App Store / Play)" },
      { id: "regional", label: "Regional gateways (UPI, local cards, etc.)" },
    ],
  },
  {
    id: "scaleYear1",
    section: "scale",
    kind: "single",
    prompt: "How many people will use this in year one?",
    helper:
      "Guess. This is not a vanity metric — it decides whether we start on a hobby host or plan for a real cloud.",
    options: [
      { id: "under-1k", label: "Under 1,000 — a launch, a studio, a bet" },
      { id: "1k-10k", label: "1,000–10,000" },
      { id: "10k-100k", label: "10,000–100,000" },
      { id: "100k-1m", label: "100,000–1 million" },
      { id: "1m-plus", label: "1 million+" },
    ],
  },
  {
    id: "scaleAmbition",
    section: "scale",
    kind: "single",
    prompt: "If this works, how large could it become?",
    helper:
      "This does not pick an expensive stack on day one. It shapes the 1 million → 1 billion story.",
    showWhen: {
      questionId: "scaleYear1",
      anyOf: ["100k-1m", "1m-plus"],
    },
    options: [
      { id: "local", label: "Small and local" },
      { id: "national", label: "National" },
      { id: "global", label: "Global, 100 million+ people" },
      { id: "billion", label: "Billion-scale target" },
    ],
  },
  {
    id: "trafficPattern",
    section: "scale",
    kind: "single",
    prompt: "How does traffic arrive?",
    showWhen: {
      any: [
        { questionId: "product", anyOf: ["api"] },
        { questionId: "scaleYear1", anyOf: ["100k-1m", "1m-plus"] },
      ],
    },
    options: [
      { id: "steady", label: "Fairly steady" },
      { id: "spiky", label: "Spiky — launches, events, or viral moments" },
      { id: "batch", label: "Mostly batch or scheduled work" },
    ],
  },
  {
    id: "geo",
    section: "scale",
    kind: "single",
    prompt: "Where are the users?",
    showWhen: {
      questionId: "scaleYear1",
      anyOf: ["10k-100k", "100k-1m", "1m-plus"],
    },
    options: [
      { id: "one-region", label: "One country or region" },
      { id: "multi-region", label: "Several regions" },
      {
        id: "worldwide",
        label: "Worldwide, and latency matters",
      },
    ],
  },
  {
    id: "readWrite",
    section: "scale",
    kind: "single",
    prompt: "Is the product more about reading or writing?",
    promptTechnical: "Read/write mix?",
    showWhen: {
      all: [
        { questionId: "role", anyOf: ["developer", "lead"] },
        { questionId: "scaleYear1", anyOf: ["100k-1m", "1m-plus"] },
      ],
    },
    options: [
      { id: "read-heavy", label: "Read-heavy" },
      { id: "write-heavy", label: "Write-heavy" },
      { id: "balanced", label: "Balanced" },
    ],
  },
  {
    id: "dataShape",
    section: "data",
    kind: "single",
    prompt: "What does the information mostly look like?",
    helper:
      "If you are not sure, pick “Not sure” — a relational database fits most products.",
    promptTechnical: "What is the primary data model?",
    showWhen: {
      not: {
        all: [
          { questionId: "product", anyOf: ["website"] },
          { questionId: "auth", anyOf: ["none"] },
        ],
      },
    },
    options: [
      {
        id: "relational",
        label: "Things that relate to each other",
        description: "Users, orders, invoices, permissions.",
      },
      {
        id: "document",
        label: "Flexible records that change shape",
        description: "JSON-like documents, CMS content, evolving schemas.",
      },
      {
        id: "timeseries",
        label: "Events or measurements over time",
        description: "Metrics, IoT, activity streams.",
      },
      {
        id: "graph",
        label: "Connections and networks",
        description: "Social graphs, recommendations, fraud rings.",
      },
      { id: "unsure", label: "Not sure" },
    ],
  },
  {
    id: "dataVolume",
    section: "data",
    kind: "single",
    prompt: "How much data do you expect in a few years?",
    showWhen: {
      any: [
        { questionId: "dataShape", anyOf: ["timeseries", "graph"] },
        { questionId: "scaleYear1", anyOf: ["100k-1m", "1m-plus"] },
      ],
    },
    options: [
      { id: "small", label: "Small — fits on one laptop comfortably" },
      { id: "growing", label: "Growing to many gigabytes" },
      { id: "tb", label: "Terabytes or more" },
      { id: "unsure", label: "Not sure" },
    ],
  },
  {
    id: "consistency",
    section: "data",
    kind: "single",
    prompt: "How strict does the data need to be?",
    promptTechnical: "What is your consistency requirement?",
    helperTechnical:
      "Strong consistency for money and inventory. Eventual consistency is fine for feeds and analytics.",
    showWhen: {
      all: [
        { questionId: "role", anyOf: ["developer", "lead"] },
        {
          any: [
            { questionId: "product", anyOf: ["store"] },
            {
              questionId: "payments",
              anyOf: ["once", "subscriptions", "marketplace"],
            },
          ],
        },
      ],
    },
    options: [
      {
        id: "strong",
        label: "Money or inventory must be exactly right",
      },
      {
        id: "eventual",
        label: "Eventual consistency is fine",
      },
      { id: "unsure", label: "Not sure" },
    ],
  },
  {
    id: "search",
    section: "data",
    kind: "single",
    prompt: "Do people need to search inside your content?",
    showWhen: {
      any: [
        {
          questionId: "product",
          anyOf: ["webapp", "web-mobile", "store", "internal", "ai"],
        },
        {
          all: [
            { questionId: "product", anyOf: ["website"] },
            { not: { questionId: "auth", anyOf: ["none"] } },
          ],
        },
      ],
    },
    options: [
      { id: "none", label: "No" },
      { id: "filter", label: "Basic filtering (status, date, category)" },
      {
        id: "fulltext",
        label: "Full-text search with typos and ranking",
      },
    ],
  },
  {
    id: "analytics",
    section: "data",
    kind: "single",
    prompt: "Do you need reporting beyond simple dashboards?",
    showWhen: {
      all: [
        { not: { questionId: "product", anyOf: ["analytics"] } },
        { questionId: "product", anyOf: ["webapp", "internal", "ai"] },
        { questionId: "role", anyOf: ["developer", "lead"] },
      ],
    },
    options: [
      { id: "none", label: "No" },
      { id: "simple", label: "Simple dashboards" },
      {
        id: "bi",
        label: "Business intelligence over large data",
      },
    ],
  },
  {
    id: "budget",
    section: "constraints",
    kind: "single",
    prompt: "What’s the monthly infrastructure budget?",
    helper: "Tools and hosting, not salaries.",
    options: [
      { id: "zero", label: "$0 — free tiers only" },
      { id: "under-50", label: "Under $50" },
      { id: "50-500", label: "$50–500" },
      { id: "500-5k", label: "$500–5,000" },
      { id: "enterprise", label: "Enterprise — cost is not the constraint" },
    ],
  },
  {
    id: "timeline",
    section: "constraints",
    kind: "single",
    prompt: "When does the first version need to exist?",
    options: [
      { id: "days", label: "Days — a prototype" },
      { id: "1-3-months", label: "1–3 months" },
      { id: "6-months", label: "6+ months" },
    ],
  },
  {
    id: "compliance",
    section: "constraints",
    kind: "multi",
    minSelections: 1,
    prompt: "Any rules about data or industry?",
    helper: "“None” is the usual answer for an early product.",
    options: [
      { id: "none", label: "None of these", exclusive: true },
      { id: "gdpr", label: "GDPR" },
      { id: "hipaa", label: "HIPAA" },
      { id: "soc2", label: "SOC 2" },
      { id: "pci", label: "PCI — we store or process card data ourselves" },
      { id: "residency", label: "Data must stay in a specific country" },
    ],
  },
  {
    id: "deployPreference",
    section: "constraints",
    kind: "single",
    prompt: "How do you want this hosted?",
    helper:
      "This is the fork between “someone else runs the machines” and “we SSH in.” VPS sits in the middle.",
    options: [
      {
        id: "serverless",
        label: "Fully managed — no servers to think about",
        description: "Vercel, Netlify, Cloudflare.",
      },
      {
        id: "paas",
        label: "A simple platform (PaaS)",
        description: "Render, Railway, Fly.",
      },
      {
        id: "vps",
        label: "A VPS I control",
        description: "Hetzner, DigitalOcean, Linode — a box you SSH into.",
      },
      {
        id: "cloud",
        label: "Our own cloud account",
        description: "AWS, GCP, or Azure.",
      },
      {
        id: "self-hosted",
        label: "Self-hosted or on-premises",
      },
      { id: "unsure", label: "No preference — recommend something" },
    ],
  },
  {
    id: "ops",
    section: "constraints",
    kind: "single",
    prompt: "Who will keep the servers healthy?",
    showWhen: {
      all: [
        { questionId: "role", anyOf: ["developer", "lead"] },
        {
          questionId: "deployPreference",
          anyOf: ["cloud", "self-hosted", "vps"],
        },
      ],
    },
    options: [
      {
        id: "none",
        label: "Nobody — we should not manage servers",
      },
      {
        id: "light",
        label: "A developer can do light operations",
      },
      {
        id: "dedicated",
        label: "A dedicated DevOps or platform team",
      },
    ],
  },
  {
    id: "existingCloud",
    section: "constraints",
    kind: "multi",
    minSelections: 1,
    prompt: "Are you already tied to a cloud?",
    showWhen: {
      any: [
        { questionId: "deployPreference", anyOf: ["cloud"] },
        { questionId: "role", anyOf: ["lead"] },
      ],
    },
    options: [
      { id: "none", label: "None", exclusive: true },
      { id: "aws", label: "AWS" },
      { id: "gcp", label: "Google Cloud" },
      { id: "azure", label: "Azure" },
      { id: "cloudflare", label: "Cloudflare" },
      { id: "microsoft", label: "Microsoft shop (.NET, Active Directory)" },
    ],
  },
  {
    id: "lockIn",
    section: "constraints",
    kind: "single",
    prompt: "How do you feel about vendor lock-in?",
    helper:
      "A hosted backend can ship faster. Open-source stacks are easier to move later.",
    showWhen: {
      all: [
        { questionId: "role", anyOf: ["developer", "lead"] },
        {
          not: {
            questionId: "deployPreference",
            anyOf: ["vps", "self-hosted", "serverless"],
          },
        },
      ],
    },
    options: [
      {
        id: "ok",
        label: "Fine with a vendor-managed backend if it ships faster",
      },
      {
        id: "portable",
        label: "Prefer open-source and portable",
      },
      { id: "unsure", label: "No preference" },
    ],
  },
  {
    id: "integrations",
    section: "integrations",
    kind: "multi",
    minSelections: 1,
    prompt: "Which extra pieces does version one actually need?",
    helper: "Skip anything you can add later.",
    showWhen: {
      not: {
        all: [
          { questionId: "product", anyOf: ["website"] },
          { questionId: "auth", anyOf: ["none"] },
        ],
      },
    },
    options: [
      { id: "none", label: "None of these", exclusive: true },
      { id: "email", label: "Transactional email" },
      { id: "push", label: "SMS or push notifications" },
      { id: "jobs", label: "Background jobs and scheduling" },
      { id: "maps", label: "Maps" },
      { id: "cms", label: "CMS for marketing content" },
      { id: "video", label: "Video streaming" },
      { id: "webhooks", label: "Webhooks to other systems" },
      { id: "analytics", label: "Product analytics" },
    ],
  },
  {
    id: "observability",
    section: "integrations",
    kind: "multi",
    minSelections: 1,
    prompt: "What do you want to see in production from day one?",
    promptTechnical: "Observability for v1?",
    showWhen: { questionId: "role", anyOf: ["developer", "lead"] },
    options: [
      { id: "errors", label: "Error tracking" },
      { id: "metrics", label: "Metrics and tracing" },
      { id: "none", label: "Not now", exclusive: true },
    ],
  },
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((question) => [question.id, question]),
);

function showWhen(condition: Question["showWhen"], answers: Answers) {
  return evaluateCondition(
    condition,
    answers,
    undefined,
    (id) => QUESTIONS_BY_ID[id],
  );
}

export function getQuestion(id: string): Question {
  const question = QUESTIONS_BY_ID[id];
  if (!question) {
    throw new Error(`Unknown question id: ${id}`);
  }
  return question;
}

export function findOptionLabel(
  questionId: string,
  optionId: string,
): string | undefined {
  return QUESTIONS_BY_ID[questionId]?.options.find(
    (option) => option.id === optionId,
  )?.label;
}

export function isQuestionVisible(
  question: Question,
  answers: Answers,
): boolean {
  return showWhen(question.showWhen, answers) !== false;
}

export function pruneHiddenAnswers(answers: Answers): Answers {
  const next: Answers = { ...answers };
  for (const question of QUESTIONS) {
    if (showWhen(question.showWhen, next) === false) {
      delete next[question.id];
    }
  }
  return next;
}

/**
 * Walks questions in array order. Hidden questions (`showWhen` is false)
 * are omitted. Undecided `showWhen` still appears so progress can grow.
 */
export function walkQuestionTree(answers: Answers = {}): QuestionWalk {
  const resolved: Answers = { ...answers };
  const visible: Question[] = [];

  for (const question of QUESTIONS) {
    const visibility = showWhen(question.showWhen, resolved);
    if (visibility === false) {
      continue;
    }
    visible.push(question);
    if (!resolved[question.id]) {
      return { visible, pending: question, complete: false, resolved };
    }
  }

  return { visible, pending: null, complete: true, resolved };
}

export function getWizardProgress(answers: Answers): WizardProgress {
  const walk = walkQuestionTree(answers);
  const candidate = QUESTIONS.filter(
    (question) => showWhen(question.showWhen, answers) !== false,
  );
  const answered = candidate.filter((question) =>
    Boolean(answers[question.id]),
  ).length;
  const total = candidate.length;
  const current = walk.pending ?? walk.visible[walk.visible.length - 1] ?? null;
  const section: SectionId | null = current?.section ?? null;
  const visibleSections = SECTION_IDS.filter((id) =>
    candidate.some((question) => question.section === id),
  );
  const sectionQuestions = candidate.filter(
    (question) => question.section === section,
  );
  const sectionStep = current
    ? sectionQuestions.findIndex((question) => question.id === current.id) + 1
    : sectionQuestions.length;
  const sectionIdIndex = section ? visibleSections.indexOf(section) : 0;

  return {
    step: walk.complete ? total : answered + 1,
    total,
    answered,
    ratio: total === 0 ? 0 : answered / total,
    section,
    sectionIndex: sectionIdIndex + 1,
    sectionTotal: Math.max(visibleSections.length, 1),
    sectionStep: Math.max(sectionStep, 1),
    sectionCount: Math.max(sectionQuestions.length, 1),
  };
}

export function questionCopy(
  question: Question,
  role: string | undefined,
  answers: Answers = {},
): { prompt: string; helper?: string } {
  const technical = role === "developer" || role === "lead";
  const product = answers.product;

  if (question.id === "ai" && product === "ai") {
    return {
      prompt: "The product is AI-first. How will you use the models?",
      helper:
        "Calling an API is the usual v1. RAG adds a vector store. Training your own is a different stack.",
    };
  }
  if (question.id === "auth" && product === "webapp") {
    return {
      prompt: "SaaS needs accounts. How should people sign in?",
      helper:
        "This picks the auth library or vendor — not the rest of the app.",
    };
  }
  if (question.id === "auth" && product === "website") {
    return {
      prompt: "Is this a public site, or do some people sign in?",
      helper: "A brochure with no accounts stays simple. A portal does not.",
    };
  }
  if (question.id === "payments" && product === "store") {
    return {
      prompt: "Checkout is in. How do you take money?",
      helper: "This is the payments vendor, not whether you have a cart.",
    };
  }
  if (question.id === "realtime" && product === "webapp") {
    return {
      prompt: "Do people need to see each other’s updates live?",
      helper:
        "Think chat, presence, or co-editing — not a page that refreshes.",
    };
  }
  if (question.id === "deployPreference" && answers.budget === "zero") {
    return {
      prompt: "Free-tier hosting, or a small VPS you control?",
      helper:
        "Vercel/Netlify are $0 for many sites. A VPS is cheap and portable if you will SSH in.",
    };
  }

  return {
    prompt:
      technical && question.promptTechnical
        ? question.promptTechnical
        : question.prompt,
    helper:
      technical && question.helperTechnical
        ? question.helperTechnical
        : question.helper,
  };
}
