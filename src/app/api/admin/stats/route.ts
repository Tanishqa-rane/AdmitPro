import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [total, accepted, rejected, pending] = await Promise.all([
    prisma.admissionForm.count(),
    prisma.admissionForm.count({ where: { status: "ACCEPTED" } }),
    prisma.admissionForm.count({ where: { status: "REJECTED" } }),
    prisma.admissionForm.count({ where: { status: "PENDING" } }),
  ]);

  return NextResponse.json({ total, accepted, rejected, pending });
}
