import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";
import { indexFaqRecord } from "@/lib/ai/indexing";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = (await request.json()) as {
    question?: string;
    answer?: string;
    sortOrder?: number;
    published?: boolean;
  };

  const faq = await prisma.aiFaq.update({
    where: { id },
    data: {
      question: body.question?.trim(),
      answer: body.answer?.trim(),
      sortOrder: body.sortOrder,
      published: body.published,
    },
  });

  console.log("[RAG] FAQ updated:", { id: faq.id, question: faq.question, answerLen: faq.answer.length });
  await indexFaqRecord(faq);
  console.log("[RAG] FAQ re-indexed:", { id: faq.id });

  return NextResponse.json(faq);
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  await prisma.aiFaq.delete({ where: { id } });
  await prisma.aiEmbeddingChunk.deleteMany({ where: { sourceType: "FAQ", sourceId: id } });
  return NextResponse.json({ success: true });
}
