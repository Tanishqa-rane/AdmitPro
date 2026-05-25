"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { admissionFormSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/middleware-guard";

export async function submitAdmissionForm(formData: FormData) {
  const session = await requireAuth();

  const getField = (key: string) => {
    const value = formData.get(key);
    return value == null ? "" : String(value);
  };

  const rawData = {
    fullName: getField("fullName"),
    dateOfBirth: getField("dateOfBirth"),
    gender: getField("gender"),
    email: getField("email"),
    phoneNumber: getField("phoneNumber"),
    address: getField("address"),
    schoolCollegeName: getField("schoolCollegeName"),
    percentageCGPA: getField("percentageCGPA"),
    courseApplyingFor: getField("courseApplyingFor"),
    passingYear: getField("passingYear"),
    parentName: getField("parentName"),
    parentRelation: getField("parentRelation"),
    parentPhone: getField("parentPhone"),
    parentEmail: formData.get("parentEmail"),
    declaration: formData.get("declaration") === "true",
  };

  const validated = admissionFormSchema.safeParse(rawData);
  if (!validated.success) {
    const issue = validated.error.issues[0];
    const field = issue.path.length > 0 ? String(issue.path[0]) : "";
    const message = issue.message === "Invalid input" && field
      ? `Please complete the ${field} field`
      : issue.message;
    return { error: message };
  }

  const data = validated.data;

  try {
    const existing = await prisma.admissionForm.findUnique({
      where: { userId: session.user.id },
    });

    if (existing && existing.status !== "REJECTED") {
      return { error: "You already have a pending or accepted application" };
    }

    const formDataToSave = {
      userId: session.user.id,
      fullName: data.fullName,
      dateOfBirth: new Date(data.dateOfBirth),
      gender: data.gender,
      email: data.email,
      phoneNumber: data.phoneNumber,
      address: data.address,
      schoolCollegeName: data.schoolCollegeName,
      percentageCGPA: data.percentageCGPA,
      courseApplyingFor: data.courseApplyingFor,
      passingYear: parseInt(data.passingYear),
      parentName: data.parentName,
      parentRelation: data.parentRelation,
      parentPhone: data.parentPhone,
      parentEmail: (data.parentEmail === null ? null : data.parentEmail),
      declaration: data.declaration as boolean,
      status: "PENDING" as const,
    };

    if (existing) {
      try {
        await prisma.admissionForm.update({
          where: { userId: session.user.id },
          data: formDataToSave,
        });
      } catch (err) {
        console.error("Update error:", err);
        return { error: `Failed to update form: ${(err as Error).message}` };
      }
    } else {
      try {
        await prisma.admissionForm.create({ data: formDataToSave });
      } catch (err) {
        console.error("Create error:", err);
        return { error: `Failed to create form: ${(err as Error).message}` };
      }
    }

    revalidatePath("/dashboard/student");
    return { success: true };
  } catch (err) {
    console.error("Submit form error:", err);
    return { error: `Failed to submit form. Please try again. ${(err as Error).message}` };
  }
}

export async function getStudentApplication() {
  const session = await requireAuth();

  const application = await prisma.admissionForm.findUnique({
    where: { userId: session.user.id },
    include: { documents: true },
  });

  return application;
}
