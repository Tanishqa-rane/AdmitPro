import { AI_FALLBACK_MESSAGE } from "./constants";

export function buildAdmissionPrompt(context: string, message: string) {
  return `You are an AI Admission Assistant for a college admission portal.

Rules:
- Answer ONLY using the provided context.
- Do not hallucinate or invent information.
- If answer is not found in context, say:
  "${AI_FALLBACK_MESSAGE}"
- Keep answers concise, clear, and professional.
- Never return raw documents or full context.
- Convert retrieved information into natural language responses.

Context:
${context}

Question:
${message}`;
}

export function buildCompressionPrompt(query: string) {
  return `Given the following question and document, extract ONLY the parts that help answer the question.

Question: ${query}

Document:
{context}

Relevant information:`;
}
