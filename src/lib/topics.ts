/**
 * Topic list and question types, with no question data. Client components import from here so the
 * 2 MB question bank in questions.ts never ends up in the browser bundle.
 */
export type Topic = "nextjs" | "react" | "javascript" | "html-css" | "react-hooks" | "ai-agents";
export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Question {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  question: string;
  answer: string;
  code?: string;
  /** Written 140-155 char complete-sentence meta description for the static question page. */
  meta?: string;
  /** ISO date or timestamp when this question's content was created or last substantially updated. */
  updatedAt?: string;
  /** Markdown list of common mistakes (content/extras). */
  mistakes?: string;
  /** Ids of follow-up questions interviewers ask next (content/extras). */
  followUps?: string[];
  /** One-line interview tip (content/extras). */
  tip?: string;
  /** Subtopic: the answer's source file, e.g. "04-rendering-perf" (labels in src/data/subtopics.ts). */
  section?: string;
  /** Author slug (src/data/authors.ts). */
  author?: string;
  /** Reviewer slug (src/data/authors.ts), when someone has reviewed the answer. */
  reviewedBy?: string;
  /** Shown in the topic hub's "Start here" block (src/data/question-flags.ts). */
  featured?: boolean;
  /** Id of the question this one was merged into: its URL 308-redirects there (src/data/question-flags.ts). */
  redirectTo?: string;
}

/** What the study app needs for lists, filters and progress; answers load per topic on demand. */
export type QuestionMeta = Pick<Question, "id" | "topic" | "difficulty" | "question">;

/** One topic's answers, as served from /data/answers/<topic>.json */
export type TopicAnswers = Record<string, { answer: string; code?: string }>;

export const TOPICS: { id: Topic; label: string; icon: string }[] = [
  { id: "nextjs", label: "Next.js", icon: "zap" },
  { id: "react", label: "React", icon: "atom" },
  { id: "javascript", label: "JavaScript", icon: "code-2" },
  { id: "html-css", label: "HTML/CSS", icon: "layout" },
  { id: "react-hooks", label: "React Hooks", icon: "anchor" },
  { id: "ai-agents", label: "AI Agents & LLMs", icon: "bot" },
];
