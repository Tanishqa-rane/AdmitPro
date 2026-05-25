import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StudentDashboard } from "@/components/forms/student-dashboard";

export default async function StudentDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "STUDENT") redirect("/dashboard/admin");

  const application = await prisma.admissionForm.findUnique({
    where: { userId: session.user.id },
    include: { documents: true },
  });

  return (
    <DashboardShell role="STUDENT" userName={session.user.name ?? "Student"}>
      <StudentDashboard application={application} userEmail={session.user.email ?? ""} />
    </DashboardShell>
  );
}
