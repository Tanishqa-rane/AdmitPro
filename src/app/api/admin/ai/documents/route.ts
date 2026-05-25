import { NextRequest, NextResponse } from "next/server";
import { AiKnowledgeCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";
import { indexDocumentRecord } from "@/lib/ai/indexing";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const documents = await prisma.aiKnowledgeDocument.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(documents);
}

export async function POST(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    title?: string;
    content?: string;
    category?: AiKnowledgeCategory;
    fileName?: string;
  };

  if (!body.title?.trim() || !body.content?.trim()) {
    return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
  }

  const doc = await prisma.aiKnowledgeDocument.create({
    data: {
      title: body.title.trim(),
      content: body.content.trim(),
      category: body.category ?? "GENERAL",
      fileName: body.fileName,
    },
  });

  console.log("[RAG] document saved:", {
    id: doc.id,
    title: doc.title,
    category: doc.category,
    contentLen: doc.content.length,
  });
  await indexDocumentRecord(doc);
  console.log("[RAG] document indexed:", { id: doc.id });

  return NextResponse.json(doc, { status: 201 });
}
