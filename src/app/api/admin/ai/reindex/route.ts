import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";
import { indexDocumentRecord, indexFaqRecord } from "@/lib/ai/indexing";
import { clearSourceVectors } from "@/lib/vector";

export async function POST() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  console.log("[REINDEX] starting reindex...");

  const [faqs, docs] = await Promise.all([
    prisma.aiFaq.findMany(),
    prisma.aiKnowledgeDocument.findMany(),
  ]);

  console.log("[REINDEX] found:", { faqs: faqs.length, docs: docs.length });

  await prisma.aiEmbeddingChunk.deleteMany({});
  console.log("[REINDEX] cleared existing chunks");

  let indexedFaqs = 0;
  let indexedDocs = 0;
  let errors: string[] = [];

  for (const faq of faqs) {
    try {
      await clearSourceVectors("FAQ", faq.id);
      await indexFaqRecord(faq);
      indexedFaqs++;
    } catch (err) {
      const msg = `FAQ ${faq.id} (${faq.question.slice(0, 40)}): ${err}`;
      console.error("[REINDEX] failed:", msg);
      errors.push(msg);
    }
  }

  for (const doc of docs) {
    try {
      await clearSourceVectors("DOCUMENT", doc.id);
      await indexDocumentRecord(doc);
      indexedDocs++;
    } catch (err) {
      const msg = `DOC ${doc.id} (${doc.title.slice(0, 40)}): ${err}`;
      console.error("[REINDEX] failed:", msg);
      errors.push(msg);
    }
  }

  const chunkCount = await prisma.aiEmbeddingChunk.count();
  console.log("[REINDEX] completed:", { indexedFaqs, indexedDocs, chunkCount, errors: errors.length });

  return NextResponse.json({
    success: errors.length === 0,
    indexedFaqs,
    indexedDocuments: indexedDocs,
    totalChunks: chunkCount,
    errors: errors.length > 0 ? errors : undefined,
  });
}
