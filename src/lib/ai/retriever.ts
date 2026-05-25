import { Document } from "@langchain/core/documents";
import { prisma } from "@/lib/prisma";
import { DEFAULT_RETRIEVAL_K, MIN_RELEVANCE_SCORE } from "./constants";

type ScoredItem = {
  sourceType: "FAQ" | "DOCUMENT";
  sourceId: string;
  title: string;
  content: string;
  category: string;
  score: number;
};

const STOP_WORDS = new Set([
  "what", "which", "where", "when", "why", "how", "who", "whom",
  "is", "are", "was", "were", "be", "been", "being",
  "do", "does", "did", "will", "would", "can", "could",
  "the", "a", "an", "in", "on", "at", "to", "for", "of",
  "by", "with", "from", "as", "and", "or", "but", "not",
  "this", "that", "these", "those", "it", "its", "we", "our",
  "you", "your", "they", "their", "he", "she", "his", "her",
  "i", "me", "my", "am", "has", "have", "had", "about",
]);

function scoreWords(text: string, queryWords: string[]): number {
  const significant = queryWords.filter((w) => !STOP_WORDS.has(w));
  if (!significant.length) return 0;
  const lower = text.toLowerCase();
  let hits = 0;
  for (const word of significant) {
    if (lower.includes(word)) hits += 1;
  }
  return hits / significant.length;
}

export async function retrieveTopChunks(query: string, k = DEFAULT_RETRIEVAL_K): Promise<{
  documents: Document[];
  context: string;
}> {
  const queryLower = query.toLowerCase().trim();
  const queryWords = queryLower.split(/\s+/).filter((w) => w.length >= 2);

  console.log("[KEYWORD] query:", query, "words:", queryWords);

  const results: ScoredItem[] = [];

  // Search published FAQs
  try {
    const faqs = await prisma.aiFaq.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 50,
    });

    for (const faq of faqs) {
      const qLower = faq.question.toLowerCase();
      const isExact =
        qLower === queryLower ||
        qLower.includes(queryLower) ||
        queryLower.includes(qLower);
      const wordScore = scoreWords(qLower, queryWords);
      const score = isExact ? 1 : wordScore;
      if (score >= MIN_RELEVANCE_SCORE) {
        results.push({
          sourceType: "FAQ",
          sourceId: faq.id,
          title: faq.question,
          content: `Q: ${faq.question}\nA: ${faq.answer}`,
          category: "GENERAL",
          score,
        });
      }
    }
  } catch (err) {
    console.error("[KEYWORD] FAQ search failed:", err);
  }

  // Search documents
  try {
    const docs = await prisma.aiKnowledgeDocument.findMany({
      orderBy: { updatedAt: "desc" },
      take: 50,
    });

    for (const doc of docs) {
      const titleScore = scoreWords(doc.title.toLowerCase(), queryWords);
      const contentScore = scoreWords(doc.content.toLowerCase(), queryWords);
      const score = Math.max(titleScore, contentScore * 0.8);
      if (score >= MIN_RELEVANCE_SCORE) {
        const snippet =
          doc.content.length > 300
            ? doc.content.slice(0, 300) + "..."
            : doc.content;
        results.push({
          sourceType: "DOCUMENT",
          sourceId: doc.id,
          title: doc.title,
          content: snippet,
          category: doc.category,
          score,
        });
      }
    }
  } catch (err) {
    console.error("[KEYWORD] document search failed:", err);
  }

  // Sort by score descending, then by type (FAQ first)
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.sourceType !== b.sourceType) return a.sourceType === "FAQ" ? -1 : 1;
    return 0;
  });

  const top = results.slice(0, k);
  console.log("[KEYWORD] top matches:", top.map((r) => ({ title: r.title, score: Number(r.score.toFixed(4)), type: r.sourceType })));

  const documents = top.map(
    (r) =>
      new Document({
        pageContent: r.content,
        metadata: {
          sourceType: r.sourceType,
          sourceId: r.sourceId,
          title: r.title,
          category: r.category,
          score: r.score,
        },
      })
  );

  const context = top
    .map((r) => {
      const tag = r.sourceType === "FAQ" ? "FAQ" : r.category;
      return `[${tag}] ${r.title}\n${r.content}`;
    })
    .join("\n\n");

  console.log("[KEYWORD] context:", context.slice(0, 500));
  return { documents, context };
}
