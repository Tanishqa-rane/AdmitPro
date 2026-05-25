"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/middleware-guard";
import { ApplicationStatus } from "@prisma/client";

export async function getApplications({
  search,
  status,
  page = 1,
  limit = 10,
  sortBy = "createdAt",
  sortOrder = "desc",
}: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: string;
}) {
  await requireRole("ADMIN");

  const where: Record<string, unknown> = {};

  if (status && status !== "ALL") {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { courseApplyingFor: { contains: search, mode: "insensitive" } },
    ];
  }

  const total = await prisma.admissionForm.count({ where });
  const applications = await prisma.admissionForm.findMany({
    where,
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { [sortBy]: sortOrder },
    skip: (page - 1) * limit,
    take: limit,
  });

  return {
    applications,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
  };
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus,
  remarks?: string
) {
  await requireRole("ADMIN");

  await prisma.admissionForm.update({
    where: { id: applicationId },
    data: {
      status,
      ...(remarks !== undefined ? { adminRemarks: remarks } : {}),
    },
  });

  revalidatePath("/dashboard/admin");
  return { success: true };
}

export async function getDashboardStats() {
  await requireRole("ADMIN");

  const [total, accepted, rejected, pending] = await Promise.all([
    prisma.admissionForm.count(),
    prisma.admissionForm.count({ where: { status: "ACCEPTED" } }),
    prisma.admissionForm.count({ where: { status: "REJECTED" } }),
    prisma.admissionForm.count({ where: { status: "PENDING" } }),
  ]);

  return { total, accepted, rejected, pending };
}

export async function getApplicationById(applicationId: string) {
  await requireRole("ADMIN");

  const application = await prisma.admissionForm.findUnique({
    where: { id: applicationId },
    include: {
      user: {
        select: { id: true, name: true, email: true, createdAt: true },
      },
      documents: true,
    },
  });

  return application;
}

export async function exportApplicationsToCSV() {
  await requireRole("ADMIN");

  const applications = await prisma.admissionForm.findMany({
    include: {
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "ID",
    "Full Name",
    "Email",
    "Phone",
    "Course",
    "School/College",
    "Percentage/CGPA",
    "Passing Year",
    "Status",
    "Applied Date",
    "Remarks",
  ];

  const rows = applications.map((app) => [
    app.id,
    app.fullName,
    app.email,
    app.phoneNumber,
    app.courseApplyingFor,
    app.schoolCollegeName,
    app.percentageCGPA,
    app.passingYear.toString(),
    app.status,
    app.createdAt.toISOString(),
    app.adminRemarks || "",
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

  return csv;
}

export async function getMonthlyApplications() {
  await requireRole("ADMIN");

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

  return Array.from(monthlyMap.entries())
    .map(([month, data]) => ({ month, ...data }))
    .sort((a, b) => a.month.localeCompare(b.month));
}
