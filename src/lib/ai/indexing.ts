import { AiFaq, AiKnowledgeDocument, Prisma } from "@prisma/client";
import { splitIntoChunks } from "./embeddings";
import { clearSourceVectors, upsertVectorChunks } from "@/lib/vector";

export async function indexFaqRecord(faq: AiFaq) {
  const content = `Q: ${faq.question}\nA: ${faq.answer}`;
  const chunks = splitIntoChunks(content);
  const metadata: Prisma.InputJsonValue = {
    type: "faq",
    title: faq.question,
    category: "GENERAL",
    content,
  };

  await clearSourceVectors("FAQ", faq.id);
  await upsertVectorChunks(
    chunks.map((chunk) => ({
      sourceType: "FAQ" as const,
      sourceId: faq.id,
      content: chunk,
      metadata,
    }))
  );
}

export async function indexDocumentRecord(doc: AiKnowledgeDocument) {
  const content = `${doc.title}\n\n${doc.content}`;
  const chunks = splitIntoChunks(content);
  const metadata: Prisma.InputJsonValue = {
    type: "document",
    title: doc.title,
    category: doc.category,
    content: doc.content,
  };

  await clearSourceVectors("DOCUMENT", doc.id);
  await upsertVectorChunks(
    chunks.map((chunk) => ({
      sourceType: "DOCUMENT" as const,
      sourceId: doc.id,
      content: chunk,
      metadata,
    }))
  );
}
