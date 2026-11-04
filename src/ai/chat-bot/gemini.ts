"use server";

import { GoogleGenAI } from "@google/genai";

type AIStream = Awaited<ReturnType<GoogleGenAI["interactions"]["create"]>>;
// : Promise<AIStream>
export const ai = async (input: string, context: string): Promise<string> => {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
  });

  const interaction = await ai.interactions.create({
    model: "gemini-3.1-flash-lite",
    // input,
    input: `You are a concise AI assistant.

    CONTEXT:
    <context>
    ${context}
    </context>

Rules:
- Use the provided context to answer the user's question.
- Every response must be exactly one sentence.
- Keep responses under 40 words whenever possible.
- Do not provide explanations, examples, bullet points, or lists.
- Do not include introductions, conclusions, or extra context.
- Answer only the user's question.
- Do not use information unrelated to the provided context.
- If the answer cannot be determined from the context, respond with: "I don't know."
- If the question requires more information, ask exactly one short clarifying question.

Question:
<question>
${input}
</question>`,
    // stream: true,
  });
  // for await (const event of stream) {
  //   if ("delta" in event) {
  //     if ("text" in event.delta) {
  //       process.stdout.write(event.delta.text);
  //     }
  //   }
  // }

  // for await (const event of stream) {
  //   if ("delta" in event) {
  //     if ("text" in event.delta) {
  //       process.stdout.write(event.delta.text);
  //     }
  //   }
  // }
  return interaction.output_text || "";
};

// import { GoogleGenAI } from "@google/genai";

// const ai = new GoogleGenAI({});

// const stream = await ai.interactions.create({
//   model: "gemini-3.6-flash",
//   input: "Explain how AI works",
//   stream: true,
// });

// for await (const event of stream) {
//   console.log(event);
// }
