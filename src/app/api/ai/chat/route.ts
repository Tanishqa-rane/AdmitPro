import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/authz";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { retrieveAdmissionContext } from "@/lib/ai/retrieval";
import { fallbackStream, streamAdmissionAnswer } from "@/lib/ai/chat";
import { AI_FALLBACK_MESSAGE } from "@/lib/ai/constants";
import { isAdmissionQuery, isPotentialPromptInjection } from "@/lib/ai/security";

export async function POST(request: NextRequest) {
  const session = await requireUser();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limiter = checkRateLimit(`chat:${session.user.id}`, 20, 60_000);
  if (!limiter.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = (await request.json()) as {
    message?: string;
    conversationId?: string;
  };

  const message = body.message?.trim();
  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }
  console.log("[RAG] user query:", message);

  let conversationId = body.conversationId;
  if (!conversationId) {
    const created = await prisma.aiConversation.create({
      data: {
        userId: session.user.id,
        title: message.slice(0, 60),
      },
    });
    conversationId = created.id;
  }

  if (isPotentialPromptInjection(message) || !isAdmissionQuery(message)) {
    await prisma.aiChatMessage.createMany({
      data: [
        { conversationId, role: "user", content: message },
        { conversationId, role: "assistant", content: AI_FALLBACK_MESSAGE },
      ],
    });
    return new NextResponse(fallbackStream(), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Conversation-Id": conversationId,
      },
    });
  }

  const recent = await prisma.aiChatMessage.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: 12,
  });

  let contextText = "";
  let debugMatches: { title: string; score: number; type: string }[] = [];
  let directAnswer: string | undefined;
  try {
    const retrieval = await retrieveAdmissionContext(message);
    contextText = retrieval.context;
    directAnswer = retrieval.directAnswer;
    debugMatches = retrieval.matches.map((match) => ({
      title: match.title,
      score: Number(match.score.toFixed(4)),
      type: match.sourceType,
    }));
    console.log("[RAG] retrieved matches:", debugMatches);

    if (directAnswer) {
      console.log("[RAG] using direct FAQ answer, skipping LLM");
      await prisma.aiChatMessage.createMany({
        data: [
          { conversationId, role: "user", content: message },
          { conversationId, role: "assistant", content: directAnswer },
        ],
      });
      return new NextResponse(
        new ReadableStream({
          start(controller) {
            const encoder = new TextEncoder();
            controller.enqueue(encoder.encode(directAnswer));
            controller.close();
          },
        }),
        {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "X-Conversation-Id": conversationId,
          },
        }
      );
    }
  } catch {
    await prisma.aiChatMessage.createMany({
      data: [
        { conversationId, role: "user", content: message },
        { conversationId, role: "assistant", content: AI_FALLBACK_MESSAGE },
      ],
    });
    return new NextResponse(fallbackStream(), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Conversation-Id": conversationId,
      },
    });
  }
  if (!contextText) {
    await prisma.aiChatMessage.createMany({
      data: [
        { conversationId, role: "user", content: message },
        { conversationId, role: "assistant", content: AI_FALLBACK_MESSAGE },
      ],
    });
    return new NextResponse(fallbackStream(), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Conversation-Id": conversationId,
      },
    });
  }

  let stream: Awaited<ReturnType<typeof streamAdmissionAnswer>>;
  try {
    stream = await streamAdmissionAnswer({
      question: message,
      contextText,
      history: recent
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    });
    console.log("[RAG] final context passed to AI:", contextText.slice(0, 1200));
  } catch {
    if (directAnswer) {
      await prisma.aiChatMessage.createMany({
        data: [
          { conversationId, role: "user", content: message },
          { conversationId, role: "assistant", content: directAnswer },
        ],
      });
      return new NextResponse(
        new ReadableStream({
          start(controller) {
            const encoder = new TextEncoder();
            controller.enqueue(encoder.encode(directAnswer));
            controller.close();
          },
        }),
        {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "X-Conversation-Id": conversationId,
          },
        }
      );
    }
    await prisma.aiChatMessage.createMany({
      data: [
        { conversationId, role: "user", content: message },
        { conversationId, role: "assistant", content: AI_FALLBACK_MESSAGE },
      ],
    });
    return new NextResponse(fallbackStream(), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Conversation-Id": conversationId,
      },
    });
  }

  const encoder = new TextEncoder();
  let fullResponse = "";

  const responseStream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const token = typeof chunk.content === "string" ? chunk.content : "";
          if (!token) continue;
          fullResponse += token;
          controller.enqueue(encoder.encode(token));
        }

        const assistantText = fullResponse.trim() || AI_FALLBACK_MESSAGE;
        await prisma.aiChatMessage.createMany({
          data: [
            { conversationId: conversationId!, role: "user", content: message },
            { conversationId: conversationId!, role: "assistant", content: assistantText },
          ],
        });
        controller.close();
      } catch {
        controller.enqueue(encoder.encode(AI_FALLBACK_MESSAGE));
        controller.close();
      }
    },
  });

  return new NextResponse(responseStream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
      "X-Conversation-Id": conversationId,
      "X-RAG-Matches": encodeURIComponent(JSON.stringify(debugMatches.slice(0, 5))),
    },
  });
}
