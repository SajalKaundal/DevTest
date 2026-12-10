import { TOPICS, type Topic } from "./topics"; // relative: also loaded by next.config.ts

/**
 * Interview-question URLs and topic labels with no question data, safe to import from client
 * components (the mobile menu and tab bar). question-pages.ts re-exports all of these.
 */
export const BASE = "/interview-questions";

export const TOPIC_INFO: Record<Topic, { label: string; blurb: string }> = {
  nextjs: {
    label: "Next.js",
    blurb:
      "Next.js interview questions on the App Router, Server Components, Server Actions, caching and revalidation, routing, rendering strategies, middleware and performance.",
  },
  react: {
    label: "React",
    blurb:
      "React interview questions on components, state, rendering, reconciliation, context, performance, React 19 features and the patterns interviewers ask about most.",
  },
  javascript: {
    label: "JavaScript",
    blurb:
      "JavaScript interview questions on closures, scope, the event loop, promises and async/await, prototypes, this, modules, and the tricky output questions interviewers love.",
  },
  "html-css": {
    label: "HTML & CSS",
    blurb:
      "HTML and CSS interview questions on semantics, accessibility, the box model, flexbox and grid, specificity, responsive design and modern CSS like :has() and container queries.",
  },
  "react-hooks": {
    label: "React Hooks",
    blurb:
      "React Hooks interview questions on useState, useEffect, useMemo, useCallback, useRef, custom hooks, the rules of hooks and the newer React 19 hooks.",
  },
  "ai-agents": {
    label: "AI Agents & LLMs",
    blurb:
      "AI agent and LLM interview questions on transformers, tokens, prompting, RAG, embeddings, tool calling, MCP, agent loops, memory, multi-agent systems, evals and safety, each with sources.",
  },
};

export const TOPIC_IDS = TOPICS.map((t) => t.id as Topic);
export const isTopic = (t: string): t is Topic => (TOPIC_IDS as string[]).includes(t);
export const topicPath = (t: Topic) => `${BASE}/${t}`;
export const topicPagePath = (t: Topic, page: number) => (page <= 1 ? topicPath(t) : `${topicPath(t)}/page/${page}`);
