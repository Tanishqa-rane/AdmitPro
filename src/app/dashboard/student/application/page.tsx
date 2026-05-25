import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StudentApplicationView } from "@/components/forms/student-application-view";

export default async function StudentApplicationPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "STUDENT") redirect("/dashboard/admin");

  const application = await prisma.admissionForm.findUnique({
    where: { userId: session.user.id },
    include: { documents: true },
  });

  return (
    <DashboardShell role="STUDENT" userName={session.user.name ?? "Student"}>
      <StudentApplicationView application={application} />
    </DashboardShell>
  );
}
