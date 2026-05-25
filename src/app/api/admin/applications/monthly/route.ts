import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const applications = await prisma.admissionForm.findMany({
    select: { createdAt: true, status: true },
  });

  const monthlyMap = new Map<string, { total: number; accepted: number; rejected: number; pending: number }>();

  applications.forEach((app) => {
    const month = app.createdAt.toISOString().slice(0, 7);
    const entry = monthlyMap.get(month) || { total: 0, accepted: 0, rejected: 0, pending: 0 };
    entry.total++;
    if (app.status === "ACCEPTED") entry.accepted++;
    else if (app.status === "REJECTED") entry.rejected++;
    else entry.pending++;
    monthlyMap.set(month, entry);
  });

  const data = Array.from(monthlyMap.entries())
    .map(([month, d]) => ({ month, ...d }))
    .sort((a, b) => a.month.localeCompare(b.month));

  return NextResponse.json(data);
}
