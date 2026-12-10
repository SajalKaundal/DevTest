/**
 * Display names for the subtopics questions are grouped under on the topic hubs. Keys are the answer
 * source files (content/answers/<topic>/<file>.md, without ".md"); every question in a file shares it.
 * Rename freely: only these labels change, never a URL.
 */
export const SUBTOPIC_LABELS: Record<string, string> = {
  "nextjs/01-fundamentals": "Fundamentals",
  "nextjs/02-routing-data": "Routing and data fetching",
  "nextjs/03-server-client": "Server and Client Components",
  "nextjs/04-api-routes": "API routes, route handlers and proxy",
  "nextjs/05-auth-optimization": "Authentication and image optimization",
  "nextjs/06-caching-styling": "Caching and styling",
  "nextjs/07-deploy-testing-seo": "Deployment, testing and SEO",

  "react/01-basics": "Basics",
  "react/02-basics-hooks": "Components, events and first hooks",
  "react/03-hooks-advanced": "Advanced hooks",
  "react/04-rendering-perf": "Rendering and performance",
  "react/05-state-routing-data": "State management, routing and data",
  "react/06-ssr-security-testing": "Server rendering, security and testing",
  "react/07-bugs-coding": "Debugging and coding questions",

  "javascript/01-basics": "Basics",
  "javascript/02-core": "Core language, array methods and the event loop",
  "javascript/03-objects-arrays-promises": "Objects, prototypes and promises",
  "javascript/04-browser": "Fetch, the DOM and browser APIs",
  "javascript/05-advanced": "Advanced internals",
  "javascript/06-perf-security-testing": "Performance, security and testing",
  "javascript/07-iterators-concurrency-coding": "Iterators, concurrency and utilities",
  "javascript/08-coding-problems": "Coding problems",

  "html-css/01-html-basics": "HTML basics",
  "html-css/02-html-advanced": "HTML elements, media, accessibility and SEO",
  "html-css/03-css-fundamentals": "CSS fundamentals",
  "html-css/04-css-layout-modern": "Layout, responsive design and modern CSS",

  "react-hooks/01-hooks": "Built-in hooks",

  "ai-agents/01-llm-fundamentals": "How LLMs work",
  "ai-agents/02-prompting": "Prompting and model features",
  "ai-agents/03-rag": "RAG and fine-tuning",
  "ai-agents/04-agents": "Agents, tools and MCP",
  "ai-agents/05-production": "Shipping to production",
};
