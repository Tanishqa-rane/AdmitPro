import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createEmbedding, cosineSimilarity } from "@/lib/ai/embeddings";
import { DEFAULT_RETRIEVAL_K, MIN_RELEVANCE_SCORE } from "@/lib/ai/constants";

type SourceType = "FAQ" | "DOCUMENT";

type IndexPayload = {
  sourceType: SourceType;
  sourceId: string;
  content: string;
  metadata: Prisma.InputJsonValue;
};

export async function upsertVectorChunks(payloads: IndexPayload[]) {
  for (const payload of payloads) {
    if (!payload.content.trim()) continue;
    const embedding = await createEmbedding(payload.content);
    await prisma.aiEmbeddingChunk.create({
      data: {
        sourceType: payload.sourceType,
        sourceId: payload.sourceId,
        content: payload.content,
        embedding,
        metadata: payload.metadata,
      },
    });
  }
}

export async function clearSourceVectors(sourceType: SourceType, sourceId: string) {
  await prisma.aiEmbeddingChunk.deleteMany({ where: { sourceType, sourceId } });
}

export async function similaritySearch(query: string, take = DEFAULT_RETRIEVAL_K) {
  const queryEmbedding = await createEmbedding(query);
  console.log("[RAG] query:", query);
  console.log("[RAG] query embedding dims:", queryEmbedding.length);

  const chunks = await prisma.aiEmbeddingChunk.findMany({
    orderBy: { createdAt: "desc" },
    take: 1200,
  });

  const scored = chunks
    .map((chunk) => ({
      ...chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding as number[]),
    }))
    .sort((a, b) => b.score - a.score);

  const top = scored.slice(0, take);
  console.log(
    "[RAG] top matches:",
    top.map((m) => ({
      sourceType: m.sourceType,
      sourceId: m.sourceId,
      score: Number(m.score.toFixed(4)),
      title:
        typeof m.metadata === "object" && m.metadata && "title" in m.metadata
          ? (m.metadata as { title?: string }).title
          : undefined,
    }))
  );

  return top.filter((item) => item.score >= MIN_RELEVANCE_SCORE);
}
