import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/authz";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { retrieveTopChunks } from "@/lib/ai/retriever";
import { AI_FALLBACK_MESSAGE } from "@/lib/ai/constants";
import { isAdmissionQuery, isPotentialPromptInjection } from "@/lib/ai/security";

function extractSentence(text: string, queryWords: string[]): string {
  const sentences = text.split(/(?<=[.?!])\s+/);
  if (!sentences.length) return text;

  // Score each sentence by how many query words it contains
  const scored = sentences.map((s) => {
    const lower = s.toLowerCase();
    let hits = 0;
    for (const w of queryWords) {
      if (lower.includes(w)) hits++;
    }
    return { sentence: s.trim(), score: queryWords.length > 0 ? hits / queryWords.length : 0 };
  });

  // Return highest-scoring sentence, or first sentence if no match
  scored.sort((a, b) => b.score - a.score);
  return scored[0].score > 0 ? scored[0].sentence : scored[0].sentence;
}

function cleanAnswer(text: string): string {
  let cleaned = text.trim();

  // Remove document/source artifacts
  cleaned = cleaned.replace(/^\[.*?\]\s*/gm, "");
  cleaned = cleaned.replace(/^Q:\s*/gm, "");
  cleaned = cleaned.replace(/^A:\s*/gm, "");
  cleaned = cleaned.replace(/\bBased on the document\b.*?(?=[.?!]|$)/gi, "");
  cleaned = cleaned.replace(/\bAccording to\b.*?(?=[.?!]|$)/gi, "");
  cleaned = cleaned.replace(/For (more|complete|detailed).*?(?=[.?!]|$)/gi, "");
  cleaned = cleaned.replace(/Please contact the admission office.*$/gim, "");

  // Remove leading numbering
  cleaned = cleaned.replace(/^\d+[.)]\s*/gm, "");

  // Remove repeated sentences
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

  // Collapse whitespace
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  cleaned = cleaned.replace(/^["'\s]+|["'\s]+$/g, "").trim();

  return cleaned;
}

export async function POST(request: NextRequest) {
  const session = await requireUser();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const limiter = checkRateLimit(`chat:${session.user.id}`, 20, 60_000);
  if (!limiter.allowed) {
    return new Response(JSON.stringify({ error: "Too many requests" }), { status: 429 });
  }

  const body = (await request.json()) as {
    message?: string;
    conversationId?: string;
  };

  let message = body.message?.trim() || "";
  if (!message) {
    return new Response(JSON.stringify({ error: "Message is required" }), { status: 400 });
  }

  console.log("[CHAT] user:", session.user.id, "message:", message);

  // Strip language prefix
  const langMatch = message.match(/^\[Answer in (\w+)\]\s*/);
  if (langMatch) message = message.slice(langMatch[0].length);

  // Security
  if (isPotentialPromptInjection(message) || !isAdmissionQuery(message)) {
    console.log("[CHAT] blocked by security filter");
    return new Response(JSON.stringify({ answer: AI_FALLBACK_MESSAGE, conversationId: body.conversationId }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  // Create or reuse conversation
  let conversationId = body.conversationId;
  if (!conversationId) {
    const created = await prisma.aiConversation.create({
      data: { userId: session.user.id, title: message.slice(0, 60) },
    });
    conversationId = created.id;
  }

  await prisma.aiChatMessage.create({
    data: { conversationId, role: "user", content: message },
  });

  // Retrieve top 2 keyword-matched chunks
  const queryWords = message.toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
  const { documents } = await retrieveTopChunks(message, 2);

  let answer = AI_FALLBACK_MESSAGE;

  if (documents.length > 0) {
    const top = documents[0];
    const meta = top.metadata ?? {};
    const score = (meta.score as number) || 0;
    const sourceType = (meta.sourceType as string) || "";

    console.log("[CHAT] best match:", { title: meta.title, score, type: sourceType });

    if (sourceType === "FAQ") {
      // Extract answer after "A: " — this is already concise
      const aMatch = top.pageContent.match(/^A:\s*(.*?)$/m);
      if (aMatch) {
        answer = aMatch[1].trim();
      } else {
        // Fallback: remove "Q:" prefix, keep only answer-like content
        const withoutQ = top.pageContent.replace(/^Q:\s*.*?\nA:\s*/m, "").trim();
        answer = withoutQ || top.pageContent;
      }
    } else if (sourceType === "DOCUMENT") {
      if (score >= 0.5) {
        // Extract the most relevant sentence from the document content
        const relevant = extractSentence(top.pageContent, queryWords);
        answer = cleanAnswer(relevant);
      }
    }

    // Final cleanup
    answer = cleanAnswer(answer);

    // If cleanup emptied the answer, fall back
    if (!answer || answer.length < 5) {
      answer = AI_FALLBACK_MESSAGE;
    }
  }

  await prisma.aiChatMessage.create({
    data: { conversationId, role: "assistant", content: answer },
  });

  console.log("[CHAT] answer:", answer);
  return new Response(JSON.stringify({ answer, conversationId }), {
    headers: { "Content-Type": "application/json" },
  });
}
