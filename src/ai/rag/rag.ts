"use server";

import { runAiSupportAgent, runMemoryAgent } from "@/ai/rag/agents";

export async function RAG(query: string) {
  // const query = "Explain me more";
  const chunks = await runMemoryAgent(query);

  const completion = await runAiSupportAgent({
    chunks,
    query,
  });

  return completion;
}
