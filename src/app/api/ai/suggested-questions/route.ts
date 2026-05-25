import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const defaultQuestions = [
  "What are the eligibility criteria for BCA?",
  "What is the admission fee and refund policy?",
  "What are the important admission deadlines?",
  "Which documents are required during application?",
];

export async function GET() {
  const faqs = await prisma.aiFaq.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 6,
    select: { question: true },
  });

  const questions = faqs.length ? faqs.map((f) => f.question) : defaultQuestions;
  return NextResponse.json({ questions });
}
