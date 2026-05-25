import { BLOCKED_QUERY_PATTERNS } from "./constants";

export function isPotentialPromptInjection(input: string): boolean {
  return BLOCKED_QUERY_PATTERNS.some((pattern) => pattern.test(input));
}

export function isAdmissionQuery(input: string): boolean {
  const normalized = input.toLowerCase();
  const keywords = [
    "admission",
    "apply",
    "application",
    "eligibility",
    "fee",
    "fees",
    "deadline",
    "date",
    "hostel",
    "placement",
    "course",
    "syllabus",
    "document",
    "scholarship",
    "entrance",
    "seat",
  ];

  return keywords.some((word) => normalized.includes(word));
}
