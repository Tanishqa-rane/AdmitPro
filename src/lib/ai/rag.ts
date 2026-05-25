import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createEmbedding, cosineSimilarity } from "./embeddings";
import { DEFAULT_RETRIEVAL_K, MIN_RELEVANCE_SCORE } from "./constants";

type SourceType = "FAQ" | "DOCUMENT";

export async function chunkText(input: string) {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 600,
    chunkOverlap: 100,
  });

  const chunks = await splitter.splitText(input);
  return chunks.filter((chunk) => chunk.trim().length > 0);
}

export async function reindexSource(
  sourceType: SourceType,
  sourceId: string,
  text: string,
  metadata?: Prisma.InputJsonValue
) {
  await prisma.aiEmbeddingChunk.deleteMany({
    where: { sourceType, sourceId },
  });

  const chunks = await chunkText(text);

  for (const chunk of chunks) {
    const embedding = await createEmbedding(chunk);
    await prisma.aiEmbeddingChunk.create({
      data: {
        sourceType,
        sourceId,
        content: chunk,
        embedding,
        metadata: metadata ?? undefined,
      },
    });
  }
}

export async function retrieveRelevantContext(query: string, k = DEFAULT_RETRIEVAL_K) {
  const queryEmbedding = await createEmbedding(query);
  const chunks = await prisma.aiEmbeddingChunk.findMany({
    take: 300,
    orderBy: { createdAt: "desc" },
  });

  const ranked = chunks
    .map((chunk) => ({
      ...chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding as number[]),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);

  const relevant = ranked.filter((item) => item.score >= MIN_RELEVANCE_SCORE);
  return relevant.map((item) => ({
    content: item.content,
    score: item.score,
    sourceType: item.sourceType,
    sourceId: item.sourceId,
  }));
}
