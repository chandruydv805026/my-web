export const EBOOK_CATEGORIES = [
  "All Editions",
  "Business & Strategy",
  "AI & Future Tech",
  "Productivity",
  "Wealth & Finance",
  "Design & Craft",
  "Self-Mastery"
];

export const FALLBACK_EBOOKS = [
  {
    id: "seed-1",
    title: "The Quiet Leverage",
    slug: "the-quiet-leverage",
    subtitle: "How Independent Builders Turn Focused Systems into Compounding Freedom",
    author: "Julian Vance",
    category: "Business & Strategy",
    coverImage: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900&auto=format&fit=crop&q=85",
    accentColor: "#0F172A",
    pdfUrl: "",
    description:
      "Most modern playbooks glorify loud hustle and constant availability. The Quiet Leverage lays out a calmer, sharper blueprint for solo founders, writers, and creators: building digital assets, repeatable workflows, and trust-first products that compound quietly while you sleep.",
    keyTakeaways: [
      "Replace linear hourly effort with permissionless assets (code, writing, and media).",
      "Design a 'One-Page Operating System' that eliminates busywork and decision fatigue.",
      "Build global credibility through extreme craftsmanship rather than aggressive marketing.",
      "Capture asymmetric upside by shipping small, focused experiments every week."
    ],
    tableOfContents: [
      { chapter: 1, title: "The Myth of Visible Busyness", pages: "04 – 29" },
      { chapter: 2, title: "Designing Permissionless Assets", pages: "30 – 62" },
      { chapter: 3, title: "The Craftsmanship Dividend", pages: "63 – 138" }
    ],
    pageCount: 138,
    readingTime: "48 min read",
    fileSize: "3.4 MB",
    language: "English",
    edition: "2026 Global Edition",
    isFree: true,
    compareAtValue: "$29",
    rating: 4.9,
    reviewCount: 412,
    reviews: [
      {
        name: "Daniel Mercer",
        location: "Austin, TX",
        rating: 5,
        comment: "Hard to believe this is completely free. Chapter 2 alone reframed how I structure my indie software products."
      },
      {
        name: "Sophie Laurent",
        location: "London, UK",
        rating: 5,
        comment: "Crisp writing without filler pages. Reads like an essay collection from Stripe Press."
      }
    ],
    downloadCount: 0,
    featured: true,
    published: true
  },
  {
    id: "seed-2",
    title: "Prompt to Product",
    slug: "prompt-to-product",
    subtitle: "Practical Architecture for Designing, Shipping, and Automating AI Workflows",
    author: "Elena Rostova",
    category: "AI & Future Tech",
    coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&auto=format&fit=crop&q=85",
    accentColor: "#1E3A5F",
    pdfUrl: "",
    description:
      "Stop treating AI as a novelty chat box. Prompt to Product breaks down how engineers, designers, and non-technical operators turn language models into dependable production workflows—covering structured prompts, evaluation loops, and latency budgets.",
    keyTakeaways: [
      "Move beyond ad-hoc prompting into deterministic JSON schemas & guardrails.",
      "Design human-in-the-loop review pipelines that catch 99% of hallucinations early.",
      "Chain fast lightweight models with reasoning models to cut API bills by 70%.",
      "Ship a real weekend micro-tool that solves one specific problem end to end."
    ],
    tableOfContents: [
      { chapter: 1, title: "Why Demo Prompts Break in Production", pages: "05 – 28" },
      { chapter: 2, title: "Context Engineering Over Magic Words", pages: "29 – 112" }
    ],
    pageCount: 112,
    readingTime: "38 min read",
    fileSize: "2.9 MB",
    language: "English",
    edition: "2026 Revised Edition",
    isFree: true,
    compareAtValue: "$24",
    rating: 4.9,
    reviewCount: 289,
    reviews: [
      {
        name: "Liam O'Connor",
        location: "Dublin, Ireland",
        rating: 5,
        comment: "Cleanest practical breakdown of context engineering I've read this year."
      }
    ],
    downloadCount: 0,
    featured: false,
    published: true
  },
  {
    id: "seed-3",
    title: "Deep Attention",
    slug: "deep-attention",
    subtitle: "Reclaiming Cognitive Clarity in an Age of Algorithmic Noise",
    author: "Marcus Thorne",
    category: "Productivity",
    coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&auto=format&fit=crop&q=85",
    accentColor: "#14532D",
    pdfUrl: "",
    description:
      "In an economy engineered to harvest fragmented seconds of your mind, uninterrupted attention is a superpower. Deep Attention offers concrete environmental resets, calendar defense tactics, and neuro-friendly routines.",
    keyTakeaways: [
      "Audit attention leaks with the 7-Day Notification Silence experiment.",
      "Structure daily 'Monastic Blocks' of 90 uninterrupted minutes before noon.",
      "Use analog scratchpads to separate capture mode from execution mode.",
      "Recover mental energy properly so deep work doesn't lead to burnout."
    ],
    tableOfContents: [
      { chapter: 1, title: "The Fragmented Mind Tax", pages: "04 – 31" },
      { chapter: 2, title: "Architecture of the 90-Minute Block", pages: "32 – 94" }
    ],
    pageCount: 94,
    readingTime: "32 min read",
    fileSize: "2.1 MB",
    language: "English",
    edition: "2026 Global Edition",
    isFree: true,
    compareAtValue: "$19",
    rating: 4.8,
    reviewCount: 215,
    reviews: [
      {
        name: "Hannah Weber",
        location: "Berlin, Germany",
        rating: 5,
        comment: "Implemented the 90-minute block rule last Monday. Finished a research draft in 3 days instead of 3 weeks."
      }
    ],
    downloadCount: 0,
    featured: false,
    published: true
  },
  {
    id: "seed-4",
    title: "First Principles of Clean Wealth",
    slug: "first-principles-clean-wealth",
    subtitle: "Simple Mental Models for Global Investing, Asymmetric Bets & Long-Term Peace",
    author: "Claire Sterling",
    category: "Wealth & Finance",
    coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&auto=format&fit=crop&q=85",
    accentColor: "#78350F",
    pdfUrl: "",
    description:
      "Financial noise is designed to make simple concepts look intimidating. Claire Sterling distills timeless principles of margin of safety, broad compounding, cash-flow resilience, and sleeping soundly at night.",
    keyTakeaways: [
      "Understand why keeping downside capped matters more than chasing speculative peaks.",
      "Design an automated 3-bucket allocation across safety, broad growth, and skill bets.",
      "Eliminate hidden lifestyle creep before raising your risk tolerance.",
      "Measure wealth in optionality and calm mornings rather than flashy objects."
    ],
    tableOfContents: [
      { chapter: 1, title: "Optionality Beats Status", pages: "04 – 54" },
      { chapter: 2, title: "Boring Portfolios Win Long Wars", pages: "55 – 124" }
    ],
    pageCount: 124,
    readingTime: "44 min read",
    fileSize: "3.1 MB",
    language: "English",
    edition: "2026 International Edition",
    isFree: true,
    compareAtValue: "$28",
    rating: 4.9,
    reviewCount: 318,
    reviews: [
      {
        name: "Noah Brooks",
        location: "Toronto, Canada",
        rating: 5,
        comment: "Zero hype, pure wisdom. Should be required reading for every 20-something starting their career."
      }
    ],
    downloadCount: 0,
    featured: false,
    published: true
  },
  {
    id: "seed-5",
    title: "Typography & Silent Craft",
    slug: "typography-and-silent-craft",
    subtitle: "Why Interfaces That Respect White Space Win Trust Instantly",
    author: "Soren Lindqvist",
    category: "Design & Craft",
    coverImage: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=900&auto=format&fit=crop&q=85",
    accentColor: "#4C1D95",
    pdfUrl: "",
    description:
      "Visitors decide whether they trust a digital product in under two hundred milliseconds. Soren Lindqvist breaks down typographic rhythm, deliberate whitespace, and micro-details that turn ordinary web pages into iconic brands.",
    keyTakeaways: [
      "Master visual hierarchy using scale, weight, and spacing before reaching for gradients.",
      "Pair editorial serifs with crisp geometric sans-serifs for unmistakable authority.",
      "Design calm reading experiences that convert without pop-up spam.",
      "Inspect Swiss grid geometry and apply it cleanly to modern web layouts."
    ],
    tableOfContents: [
      { chapter: 1, title: "First Impressions in 200 Milliseconds", pages: "04 – 42" },
      { chapter: 2, title: "Rhythm, Measure, and Air", pages: "43 – 88" }
    ],
    pageCount: 88,
    readingTime: "30 min read",
    fileSize: "4.2 MB",
    language: "English",
    edition: "2026 Collector's PDF",
    isFree: true,
    compareAtValue: "$32",
    rating: 4.9,
    reviewCount: 194,
    reviews: [
      {
        name: "Maya Lin",
        location: "Singapore",
        rating: 5,
        comment: "Beautifully explained. Immediately improved my product landing page layout after reading Chapter 1."
      }
    ],
    downloadCount: 0,
    featured: false,
    published: true
  },
  {
    id: "seed-6",
    title: "The Asymmetric Morning",
    slug: "the-asymmetric-morning",
    subtitle: "Ninety Minutes Before the World Wakes Up: Designing High-Energy Rituals",
    author: "Nadia Chen",
    category: "Self-Mastery",
    coverImage: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900&auto=format&fit=crop&q=85",
    accentColor: "#7F1D1D",
    pdfUrl: "",
    description:
      "Forget 4:00 AM ice-bath clichés. The Asymmetric Morning presents a science-grounded, humane approach to winning your earliest ninety minutes—combining natural light, hydration, zero-phone buffers, and single-target momentum.",
    keyTakeaways: [
      "Understand circadian cortisol rhythms and why scrolling in bed wrecks focus all day.",
      "Install a gentle 15-minute transition before opening email or messaging apps.",
      "Anchor your day around one meaningful output before noon.",
      "Adapt your ritual gracefully when traveling across time zones."
    ],
    tableOfContents: [
      { chapter: 1, title: "Don't Let Strangers Start Your Day", pages: "04 – 38" },
      { chapter: 2, title: "Consistency Without Perfection", pages: "39 – 76" }
    ],
    pageCount: 76,
    readingTime: "26 min read",
    fileSize: "1.9 MB",
    language: "English",
    edition: "2026 Free Edition",
    isFree: true,
    compareAtValue: "$16",
    rating: 4.8,
    reviewCount: 263,
    reviews: [
      {
        name: "Ethan Walker",
        location: "Melbourne, Australia",
        rating: 5,
        comment: "Short, refreshing, zero toxic hustle jargon. I finished it over coffee in one sitting."
      }
    ],
    downloadCount: 0,
    featured: false,
    published: true
  }
];
