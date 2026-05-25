import { ChatOpenAI } from "@langchain/openai";
import { AIMessage, BaseMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { AI_FALLBACK_MESSAGE, MAX_HISTORY_MESSAGES } from "./constants";
import { buildAdmissionPrompt } from "./prompt";

export type ChatHistoryItem = { role: "user" | "assistant"; content: string };

function getChatModel() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured. Set it in .env to enable AI answers.");
  }
  return new ChatOpenAI({
    model: "gpt-4o-mini",
    apiKey,
    temperature: 0.1,
  });
}

export function postProcessAnswer(answer: string): string {
  let cleaned = answer.trim();

  // Remove repeated sentences (case-insensitive)
  const seen = new Set<string>();
  const sentences = cleaned.split(/(?<=[.?!])\s+/);
  const unique: string[] = [];
  for (const s of sentences) {
    const key = s.toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(s);
    }
  }
  cleaned = unique.join(" ");

  // Strip all document/metadata formatting artifacts
  cleaned = cleaned.replace(/^\[(FAQ|DOCUMENT|GUIDELINE|ELIGIBILITY|FEES|DATES|HOSTEL|PLACEMENT|COURSE|GENERAL)\]\s*/gm, "");
  cleaned = cleaned.replace(/^Q:\s*/gm, "");
  cleaned = cleaned.replace(/^A:\s*/gm, "");
  cleaned = cleaned.replace(/^Context:\s*/gm, "");
  cleaned = cleaned.replace(/^Source.*$/gm, "");
  cleaned = cleaned.replace(/^---+/gm, "");

  // Remove numbered list prefixes
  cleaned = cleaned.replace(/^\d+[.)]\s*/gm, "");

  // Collapse multiple spaces/newlines
  cleaned = cleaned.replace(/\n{2,}/g, "\n");
  cleaned = cleaned.replace(/[ \t]+/g, " ");

  // Limit to 4 sentences
  const finalSentences = cleaned.split(/(?<=[.?!])\s+/);
  if (finalSentences.length > 4) {
    cleaned = finalSentences.slice(0, 4).join(" ");
  }

  // Strip leading/trailing quotes, whitespace
  cleaned = cleaned.replace(/^["'\s]+|["'\s]+$/g, "").trim();

  // Final safety: if answer still looks like raw document dump, truncate
  if (cleaned.length > 500 && !cleaned.includes("?")) {
    const firstSentence = cleaned.split(/[.?!]/)[0];
    if (firstSentence) {
      cleaned = firstSentence.trim() + ". Please contact the admission office for more details.";
    }
  }

  return cleaned || AI_FALLBACK_MESSAGE;
}

export async function streamAdmissionAnswer(input: {
  question: string;
  contextText: string;
  history: ChatHistoryItem[];
}) {
  const history: BaseMessage[] = input.history
    .slice(-MAX_HISTORY_MESSAGES)
    .map((item) => (item.role === "user" ? new HumanMessage(item.content) : new AIMessage(item.content)));

  const prompt = buildAdmissionPrompt(input.contextText, input.question);
  console.log("[LLM] final prompt:", prompt.slice(0, 600));

  const stream = await getChatModel().stream([
    new SystemMessage("You are an AI Admission Assistant. Answer concisely using only the provided context. Never dump raw documents."),
    ...history,
    new HumanMessage(prompt),
  ]);

  return stream;
}

export async function generateAdmissionAnswer(input: {
  question: string;
  contextText: string;
  history: ChatHistoryItem[];
}) {
  const history: BaseMessage[] = input.history
    .slice(-MAX_HISTORY_MESSAGES)
    .map((item) => (item.role === "user" ? new HumanMessage(item.content) : new AIMessage(item.content)));

  const prompt = buildAdmissionPrompt(input.contextText, input.question);
  console.log("[LLM] final prompt (non-streaming):", prompt.slice(0, 600));

  const response = await getChatModel().invoke([
    new SystemMessage("You are an AI Admission Assistant. Answer concisely using only the provided context. Never dump raw documents."),
    ...history,
    new HumanMessage(prompt),
  ]);

  const content =
    typeof response.content === "string"
      ? response.content
      : response.content
          .map((part) => (typeof part === "string" ? part : ""))
          .join("")
          .trim();

  const processed = postProcessAnswer(content);
  console.log("[LLM] final answer:", processed);
  return processed;
}

export function fallbackStream() {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(AI_FALLBACK_MESSAGE));
      controller.close();
    },
  });
}
