import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const applications = await prisma.admissionForm.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  const headers = "ID,Full Name,Email,Phone,Course,School/College,Percentage/CGPA,Passing Year,Status,Date,Remarks\n";
  const rows = applications
    .map((app) =>
      [
        app.id,
        app.fullName,
        app.email,
        app.phoneNumber,
        app.courseApplyingFor,
        app.schoolCollegeName,
        app.percentageCGPA,
        app.passingYear,
        app.status,
        app.createdAt.toISOString(),
        `"${(app.adminRemarks || "").replace(/"/g, '""')}"`,
      ].join(",")
    )
    .join("\n");

  const csv = headers + rows;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=applications.csv",
    },
  });
}
