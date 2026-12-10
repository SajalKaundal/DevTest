import type { Topic } from "@/lib/topics";

/**
 * Server-rendered intros for the topic hubs and app pages. Separate paragraphs with a blank line
 * ("\n\n"). An empty string renders nothing. Keep each intro unique to its page and avoid exact
 * question counts (the pages show live counts).
 *
 * TODO(content): replace each topic intro and `questionsAnswers` with your own 150-300 words covering
 * what the topic includes and how to prepare for it. The current short texts are interim drafts written
 * by Claude from the page structure; they are live until you replace them.
 */
export const TOPIC_INTROS: Record<Topic, string> = {
  nextjs:
    "These questions follow the order most Next.js interviews take: fundamentals and routing first, then data fetching, Server and Client Components, route handlers and proxy (middleware), authentication, caching, styling, and finally deployment, testing and SEO. Answers target the App Router, with Pages Router notes where interviewers still ask about it.",
  react:
    "Start with components, props and state, then work through hooks, rendering and performance, state management, routing and data fetching, and server rendering, security and testing. The last section covers debugging and hands-on coding questions, the kind asked in machine coding rounds.",
  javascript:
    "Covers the language from the basics to the questions that trip up experienced developers: scope and closures, this, prototypes, the event loop, promises and async/await, the browser APIs, performance, security and testing. The final sections are coding problems such as polyfills, array utilities and concurrency helpers, each with a solution you can run.",
  "html-css":
    "Begins with HTML structure, semantics and accessibility, then moves to CSS fundamentals like selectors, specificity and the box model, and on to layout with flexbox and grid, media queries, responsive design and modern CSS such as nesting.",
  "react-hooks":
    "A focused set on the built-in hooks: useState, useEffect, useContext, useReducer, useCallback, useMemo, useRef, useLayoutEffect, useImperativeHandle and useDebugValue, plus the React 19 additions use, useActionState, useFormStatus and useOptimistic. Each answer explains when to reach for the hook and the mistakes interviewers look for.",
  "ai-agents":
    "Follows the same five stages as the AI learning path: how LLMs work, prompting and model features, RAG and fine-tuning, agents, tools and MCP, and shipping to production. Each answer is written for frontend and full-stack developers moving into AI work, with TypeScript examples and links to sources.",
};

export const PAGE_INTROS = {
  questionsAnswers:
    "The study app is the place to practise: pick a topic, filter by difficulty, mark questions as you learn them, keep notes and listen to answers. Your progress is saved in this browser only. To read a single answer or share a link to it, open its topic page below, where every question has its own page.",
  codingRound:
    "Each task gives you requirements and a timer, so you can rehearse the pressure of a live screening call. Build your solution first, then compare it with the worked solution and the notes on what interviewers check.",
  playground:
    "Write and run code without installing anything. Switch between JavaScript, TypeScript and HTML/CSS, see console output or a live preview, and share what you wrote with a link. Runnable examples from the interview answers open here, ready to edit.",
  about: "",
  /**
   * /about, "How answers are written and checked": your real process in 3-5 sentences (sources you
   * check against, how examples are tested, how corrections are handled). TODO(content)
   */
  aboutProcess: "",
} satisfies Record<string, string>;
