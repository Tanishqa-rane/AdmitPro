import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [faqCount, docCount, chunkCount, conversationCount, messageCount] = await Promise.all([
    prisma.aiFaq.count(),
    prisma.aiKnowledgeDocument.count(),
    prisma.aiEmbeddingChunk.count(),
    prisma.aiConversation.count(),
    prisma.aiChatMessage.count(),
  ]);

  const topQuestionsRaw = await prisma.aiChatMessage.groupBy({
    by: ["content"],
    where: { role: "user" },
    _count: { content: true },
    orderBy: { _count: { content: "desc" } },
    take: 8,
  });

  return NextResponse.json({
    faqCount,
    docCount,
    chunkCount,
    conversationCount,
    messageCount,
    topQuestions: topQuestionsRaw.map((row) => ({
      question: row.content,
      count: row._count.content,
    })),
  });
}
