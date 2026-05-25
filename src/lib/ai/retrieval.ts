// Deprecated: use retriever.ts directly
import { retrieveTopChunks } from "./retriever";

export type RetrievedMatch = {
  sourceType: string;
  sourceId: string;
  score: number;
  title: string;
  content: string;
  category?: string;
};

export type RetrievalResult = {
  context: string;
  matches: RetrievedMatch[];
  source: "vector" | "none";
  directAnswer?: string;
};

export async function retrieveAdmissionContext(query: string): Promise<RetrievalResult> {
  const { documents, context } = await retrieveTopChunks(query, 3);

  const matches: RetrievedMatch[] = documents.map((doc) => {
    const meta = doc.metadata ?? {};
    return {
      sourceType: (meta.sourceType as string) || "UNKNOWN",
      sourceId: (meta.sourceId as string) || "",
      score: (meta.score as number) || 0,
      title: (meta.title as string) || "Unknown",
      content: doc.pageContent,
      category: meta.category as string | undefined,
    };
  });

  return {
    context,
    matches,
    source: matches.length ? "vector" : "none",
    directAnswer: undefined,
  };
}
