/**
 * ============================================================================
 * PORTFOLIO CONFIGURATION & DATA
 * ============================================================================
 */

export const CONTACT_EMAIL = 'nikhilambure25@gmail.com';
export const GITHUB_URL = 'https://github.com/NikhilAmbure';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/nikhil-ambure-8a41a7248/';
export const CHESS_URL = 'https://www.chess.com/member/n1kh1l_a11';
export const LEETCODE_URL = 'https://leetcode.com/u/N1kh1L_A/';
export const X_URL = 'https://x.com/N1kh1l_A0';

export const PROJECTS = {
  insightdocs: {
    id: 'insightdocs',
    title: 'InsightDocs AI',
    tagline: 'Citation-backed agentic RAG workspace for multi-document analysis and comparison.',
    overview:
      'Built an end-to-end document intelligence SaaS that ingests multi-format documents into shared workspaces, runs hybrid vector and full-text search with FlashRank (ms-marco-MiniLM-L-12-v2) reranking, and streams answers over Django Channels WebSockets.',
    highlights: [
      'Designed a parent-child chunking pipeline storing page numbers and bounding-box coordinates alongside an agentic retrieval layer and multi-LLM routing across Google Gemini and DeepSeek, enabling side-by-side document comparison and verifiable source citations.',
      'Engineered for production with pgvector HNSW indexes, asynchronous Celery and Redis ingestion pipelines, custom rate limiting, OTP-based 2FA, and a tiered subscription and credit-ledger system.',
    ],
    stack: [
      'Python',
      'Django',
      'Django Channels',
      'PostgreSQL',
      'pgvector',
      'Celery',
      'Redis',
      'FlashRank',
      'Gemini',
      'DeepSeek',
      'Docker',
      'LangChain',
      'LangGraph',
      'Tailwind',
    ],
    url: 'https://insightdocsai-production.up.railway.app/',
    githubUrl: 'https://github.com/NikhilAmbure/InsightDocs_AI',
  },
  ratelimiter: {
    id: 'ratelimiter',
    title: 'Distributed Rate Limiter',
    tagline:
      'Atomic Redis rate-limiting engine and middleware across a multi-instance Django and Nginx cluster.',
    overview:
      'Built a distributed rate-limiting system implementing fixed window, sliding window, and token bucket algorithms in Redis with atomic Lua scripts and pooled connections to prevent race conditions under concurrent load.',
    highlights: [
      'Designed a reusable django_distributed_ratelimit package and Django middleware deployed behind Nginx and Docker Compose with dedicated race-condition experiments, distributed load tests, and a React visualization frontend.',
      'Benchmarked naive vs. atomic implementations across boundary bursts, refill behavior, and distributed concurrency to enforce strict quotas across stateless application nodes.',
    ],
    stack: ['Python', 'Lua', 'Django', 'Nginx', 'Redis', 'Docker', 'React'],
    url: 'https://distributed-rate-limiter-three.vercel.app/',
    githubUrl: 'https://github.com/NikhilAmbure/Distributed-Rate-Limiter',
  },
  vocly: {
    id: 'vocly',
    title: 'Vocly AI',
    badge: 'Under Development',
    tagline:
      'Voice-first AI language learning platform designed for natural, real-time conversations.',
    overview:
      'Building an interactive language tutor powered by real-time speech recognition, AI-driven responses, and natural voice synthesis.',
    highlights: [
      'Focused on low-latency conversations, instant voice interruption, pronunciation feedback, and personalized language practice.',
    ],
    stack: ['Python', 'Django', 'React', 'LangChain', 'LiveKit', 'WebSockets', 'Redis', 'OpenAI'],
    url: 'https://vocly-xi.vercel.app/',
  },
  researchassistant: {
    id: 'researchassistant',
    title: 'Agentic Research Assistant',
    badge: 'Under Development',
    tagline:
      'Multi-tool agentic research assistant built with LangGraph, Django, and real-time streaming.',
    overview:
      'Orchestrates stateful multi-step research workflows using LangGraph nodes, custom agent tools, and Django REST / WebSocket + Celery async execution.',
    highlights: [
      'Focused on structured agent state management, tool-augmented reasoning, real-time response streaming, and reproducible backend testing.',
    ],
    stack: [
      'Python',
      'Django',
      'LangGraph',
      'Celery',
      'Redis',
      'WebSockets',
      'React',
      'Docker',
    ],
    githubUrl: 'https://github.com/NikhilAmbure/Agentic-Research-Assistant',
  },
  plotter: {
    id: 'plotter',
    title: 'Plotter',
    tagline:
      'Interactive typing speed test built for fun with React, synthesized keystroke audio, and live performance tracking.',
    overview:
      'Features plain words and programming code modes, a virtual keyboard, pulse graphs, leaderboards, and a lightweight Python API backed by SQLite.',
    highlights: [
      'Built to experiment with crisp typing UI interactions, custom sound hooks, and quick full-stack play.',
    ],
    stack: [
      'React',
      'JavaScript',
      'Python',
      'Django',
      'SQLite',
      'Tailwind',
    ],
    url: 'https://plotter-green.vercel.app/',
    githubUrl: 'https://github.com/NikhilAmbure/Plotter',
  },
};

export const BLOG_POSTS = [
  {
    id: 'rag-citations',
    title: 'Making RAG citations actually trustworthy',
    date: 'Oct 2026',
    readTime: '4 min read',
    tag: 'Applied AI',
    excerpt:
      'Why naive fixed-size chunking breaks provenance, and how layout-aware spans fix hallucinated references.',
    body: [
      'Most RAG prototypes look impressive on clean demo PDFs and quietly fall apart the moment a user uploads a 140-page financial filing or a multi-column research paper. The culprit is rarely the LLM itself—it is almost always how text was sliced before it ever reached the vector store.',
      'When you split strictly by token count, tables lose their headers, footnotes drift away from the paragraphs they qualify, and the retrieved chunk gives the model just enough half-context to sound confident while being subtly wrong.',
      'In InsightDocs, we switched to structure-first ingestion: preserving heading hierarchies, keeping tables intact as markdown + JSON summaries, and storing bounding-box coordinates alongside every chunk. That lets the UI jump directly to the highlighted sentence so users can verify answers in one glance.',
    ],
  },
  {
    id: 'redis-lua-limiters',
    title: 'Sub-millisecond rate limiting with Redis Lua',
    date: 'Aug 2026',
    readTime: '5 min read',
    tag: 'Backend',
    excerpt:
      'Avoiding race conditions in distributed sliding-window counters without turning your cache into a bottleneck.',
    body: [
      'A classic mistake when building a distributed rate limiter is reading a counter from Redis, checking the threshold in application code, and incrementing it in a second round trip. Under concurrent bursts, dozens of requests slip through the gap between read and write.',
      'Moving the check-and-update into a tiny atomic Lua script eliminates the race condition and cuts network round trips in half. Even better, pairing a token bucket for burst allowance with a sliding window for sustained quotas gives you smooth traffic shaping without punishing legitimate spikes.',
      'The final piece is graceful degradation: if Redis ever blips, failing open with a lightweight in-memory token bucket keeps your core API online instead of turning a cache hiccup into a full outage.',
    ],
  },
];

export const SKILL_STICKERS = [
  { id: 'python', label: 'Python', dot: '#3B82F6' },
  { id: 'django', label: 'Django', dot: '#10B981' },
  { id: 'react', label: 'React', dot: '#0EA5E9' },
  { id: 'rabbitmq', label: 'RabbitMQ', dot: '#52525B' },
  { id: 'postgres', label: 'PostgreSQL', dot: '#6366F1' },
  { id: 'redis', label: 'Redis', dot: '#EF4444' },
  { id: 'docker', label: 'Docker', dot: '#0284C7' },
  { id: 'tailwind', label: 'Tailwind', dot: '#06B6D4' },
  { id: 'langchain', label: 'LangChain', dot: '#16A34A' },
  { id: 'langgraph', label: 'LangGraph', dot: '#16A34A' },
  { id: 'rag', label: 'RAG', dot: '#8B5CF6' },
  { id: 'websockets', label: 'WebSockets', dot: '#F59E0B' },
  { id: 'agentic ai', label: 'Agentic AI', dot: '#EC4899' },
  { id: 'aws', label: 'AWS', dot: '#F97316' },
  { id: 'linux', label: 'Linux', dot: '#71717A' },
  { id: 'git', label: 'Git', dot: '#EA580C' },
  { id: 'system-design', label: 'Systems', dot: '#64748B' },
];

// 18 compact, non-overlapping offsets (dx, dy in px) framing the avatar & headline
export const STICKER_OFFSETS = [
  // Upper-left arc flanking the avatar
  [-135, -165],
  [-220, -125],
  [-145, -88],
  // Upper-right arc flanking the avatar
  [135, -165],
  [220, -125],
  [145, -88],
  // Left flank beside the headline
  [-315, -58],
  [-370, -12],
  [-315, 36],
  [-365, 82],
  [-260, 108],
  // Right flank beside the headline
  [315, -58],
  [370, -12],
  [315, 36],
  [365, 82],
  [260, 108],
  // Lower-left & lower-right corners below the headline
  [-138, 132],
  [138, 132],
];

export const ABOUT_PARAGRAPHS = [
  {
    id: 'greeting',
    emphasis: true,
    segments: [{ type: 'text', text: 'Hi there 👋' }],
  },
  {
    id: 'intro',
    segments: [
      {
        type: 'text',
        text: "I'm a Full-Stack Developer & AI Systems Builder focused on building intelligent applications and reliable backend systems.",
      },
    ],
  },
  {
    id: 'projects',
    segments: [
      { type: 'text', text: "Currently, I'm building " },
      { type: 'project', projectId: 'vocly', text: 'Vocly', hoverIdx: 0 },
      { type: 'text', text: ", a voice-first AI language tutor. I've also built " },
      { type: 'project', projectId: 'insightdocs', text: 'InsightDocs AI', hoverIdx: 2 },
      { type: 'text', text: ', an agentic RAG workspace, and ' },
      { type: 'project', projectId: 'ratelimiter', text: 'Distributed Rate Limiter', hoverIdx: 3 },
      { type: 'text', text: ', a project exploring concurrency and traffic management.' },
    ],
  },
  {
    id: 'stack',
    segments: [
      {
        type: 'text',
        text: "I work with Python, Django, React, Celery, PostgreSQL, and Redis. I'm also exploring AI agents, RAG, real-time communication, and distributed systems.",
      },
    ],
  },
  {
    id: 'outside',
    segments: [
      { type: 'text', text: 'Outside coding, I write ' },
      { type: 'blogs', text: 'engineering notes', hoverIdx: 5 },
      {
        type: 'text',
        text: ', explore new technologies, and play rapid chess on Chess.com.',
      },
    ],
  },
  {
    id: 'philosophy',
    segments: [
      {
        type: 'text',
        text: 'I enjoy understanding systems, solving engineering problems, and building practical software.',
      },
    ],
  },
  {
    id: 'connect',
    segments: [{ type: 'text', text: "Let's connect ✨" }],
  },
];

// Precompute flat character timeline for seamless multi-paragraph typing
export const ABOUT_TIMELINE = (() => {
  let cursor = 0;
  const paragraphs = ABOUT_PARAGRAPHS.map((p) => {
    const start = cursor;
    const segments = p.segments.map((seg) => {
      const segStart = cursor;
      cursor += seg.text.length;
      return { ...seg, start: segStart, end: cursor };
    });
    return { ...p, start, end: cursor, segments };
  });
  const flatText = ABOUT_PARAGRAPHS.map((p) => p.segments.map((s) => s.text).join('')).join('');
  return { paragraphs, totalChars: cursor, flatText };
})();
