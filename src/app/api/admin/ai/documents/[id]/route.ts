import { NextRequest, NextResponse } from "next/server";
import { AiKnowledgeCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";
import { indexDocumentRecord } from "@/lib/ai/indexing";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const body = (await request.json()) as {
    title?: string;
    content?: string;
    category?: AiKnowledgeCategory;
    fileName?: string | null;
  };

  const doc = await prisma.aiKnowledgeDocument.update({
    where: { id },
    data: {
      title: body.title?.trim(),
      content: body.content?.trim(),
      category: body.category,
      fileName: body.fileName ?? undefined,
    },
  });

  console.log("[RAG] document updated:", {
    id: doc.id,
    title: doc.title,
    category: doc.category,
    contentLen: doc.content.length,
  });
  await indexDocumentRecord(doc);
  console.log("[RAG] document re-indexed:", { id: doc.id });

  return NextResponse.json(doc);
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  await prisma.aiKnowledgeDocument.delete({ where: { id } });
  await prisma.aiEmbeddingChunk.deleteMany({ where: { sourceType: "DOCUMENT", sourceId: id } });
  return NextResponse.json({ success: true });
}
