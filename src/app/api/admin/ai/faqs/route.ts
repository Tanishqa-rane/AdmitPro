import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";
import { indexFaqRecord } from "@/lib/ai/indexing";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const faqs = await prisma.aiFaq.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(faqs);
}

export async function POST(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    question?: string;
    answer?: string;
    sortOrder?: number;
    published?: boolean;
  };

  if (!body.question?.trim() || !body.answer?.trim()) {
    return NextResponse.json({ error: "Question and answer are required" }, { status: 400 });
  }

  const faq = await prisma.aiFaq.create({
    data: {
      question: body.question.trim(),
      answer: body.answer.trim(),
      sortOrder: body.sortOrder ?? 0,
      published: body.published ?? true,
    },
  });

  console.log("[RAG] FAQ saved:", { id: faq.id, question: faq.question, answerLen: faq.answer.length });
  await indexFaqRecord(faq);
  console.log("[RAG] FAQ indexed:", { id: faq.id });

  return NextResponse.json(faq, { status: 201 });
}
