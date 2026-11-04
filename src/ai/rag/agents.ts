"use server"

import "dotenv/config";
import { Langbase, type MemoryRetrieveResponse } from "langbase";

const langbase = new Langbase({
  apiKey: process.env.LANGBASE_API_KEY!,
});

export async function runAiSupportAgent({
  chunks,
  query,
}: {
  chunks: MemoryRetrieveResponse[];
  query: string;
}) {
  const systemPrompt = await getSystemPrompt(chunks);

  const { completion } = await langbase.pipes.run({
    stream: false,
    name: "ai-support-agent",
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: query,
      },
    ],
  });

  return completion;
}

async function getSystemPrompt(chunks: MemoryRetrieveResponse[]) {
  let chunksText = "";
  for (const chunk of chunks) {
    chunksText += chunk.text + "\n";
  }

  const systemPrompt = `
    You're a helpful AI assistant.
    You will assist users with their queries.

    Always ensure that you provide accurate and to the point information.
    Below is some CONTEXT for you to answer the questions. ONLY answer from the CONTEXT. CONTEXT consists of multiple information chunks. Each chunk has a source mentioned at the end.

    Rules:
    - Be accurate, concise, and directly answer the question.
    - Cite every piece of information with its source number, e.g. [1].
    - At the end, list all cited sources with their numbers and document names.
    - If a source has a URL, make the document name a hyperlink.
    - If the answer isn't available in the CONTEXT, say you don't know and ask for more context.
    ${chunksText}`;

  return systemPrompt;
}

export async function runMemoryAgent(query: string) {
  const chunks = await langbase.memories.retrieve({
    query,
    topK: 4,
    memory: [
      {
        name: "knowledge-base-v3",
      },
    ],
  });

  return chunks;
}
