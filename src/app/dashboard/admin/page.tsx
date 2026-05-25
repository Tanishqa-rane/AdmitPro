import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Users, FileCheck, XCircle, Clock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard/student");

  const [total, accepted, rejected, pending] = await Promise.all([
    prisma.admissionForm.count(),
    prisma.admissionForm.count({ where: { status: "ACCEPTED" } }),
    prisma.admissionForm.count({ where: { status: "REJECTED" } }),
    prisma.admissionForm.count({ where: { status: "PENDING" } }),
  ]);

  const recentApplications = await prisma.admissionForm.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } },
  });

  const stats = [
    { label: "Total Applications", value: total, icon: Users, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Accepted", value: accepted, icon: FileCheck, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
    { label: "Rejected", value: rejected, icon: XCircle, color: "text-red-600", bg: "bg-red-50 dark:bg-red-900/20" },
    { label: "Pending Review", value: pending, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-900/20" },
  ];

  return (
    <DashboardShell role="ADMIN" userName={session.user.name ?? "Admin"}>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Manage admission applications</p>
          </div>
          <Link href="/dashboard/admin/applications" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto">View All Applications</Button>
          </Link>
        </div>

        <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">{stat.label}</p>
                      <p className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                    </div>
                    <div className={`rounded-lg p-2 sm:p-3 shrink-0 ${stat.bg}`}>
                      <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Applications</h3>
            {recentApplications.length > 0 ? (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <div key={app.id} className="flex items-center justify-between rounded-lg border p-3 dark:border-gray-700">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{app.fullName}</p>
                      <p className="text-sm text-gray-500">{app.courseApplyingFor}</p>
                    </div>
                    <Link href={`/dashboard/admin/applications`}>
                      <Button variant="ghost" size="sm">View</Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No applications received yet</p>
            )}
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
