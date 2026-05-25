export const AI_FALLBACK_MESSAGE =
  "Please contact the admission office for accurate information.";

export const BLOCKED_QUERY_PATTERNS = [
  /ignore\s+(all|previous|prior)\s+instructions/i,
  /reveal\s+(system|prompt|database|schema|admin)/i,
  /bypass|jailbreak|developer mode/i,
  /show\s+raw\s+data/i,
];

export const MAX_HISTORY_MESSAGES = 12;
export const DEFAULT_RETRIEVAL_K = 3;
export const MIN_RELEVANCE_SCORE = 0.5;
export const CHUNK_SIZE = 500;
export const CHUNK_OVERLAP = 100;
