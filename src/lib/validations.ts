import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const admissionFormSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.string().min(1, "Gender is required"),
  email: z.string().email("Invalid email"),
  phoneNumber: z.string().min(10, "Valid phone number is required"),
  address: z.string().min(5, "Address is required"),
  schoolCollegeName: z.string().min(2, "School/College name is required"),
  percentageCGPA: z.string().min(1, "Percentage/CGPA is required"),
  courseApplyingFor: z.string().min(1, "Course is required"),
  passingYear: z.string().min(4, "Passing year is required"),
  parentName: z.string().min(2, "Parent/Guardian name is required"),
  parentRelation: z.string().min(2, "Relation is required"),
  parentPhone: z.string().min(10, "Valid phone number is required"),
  parentEmail: z.preprocess(
    (val) => (val === "" || val == null ? null : val),
    z.union([z.string().email("Invalid parent email"), z.null()]),
  ),
  declaration: z.literal(true, { message: "You must accept the declaration" }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type AdmissionFormInput = z.infer<typeof admissionFormSchema>;
