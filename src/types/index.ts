import { Role, ApplicationStatus } from "@prisma/client";

export type { Role, ApplicationStatus };

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  image?: string | null;
}

export interface AdmissionFormData {
  fullName: string;
  dateOfBirth: Date;
  gender: string;
  email: string;
  phoneNumber: string;
  address: string;
  schoolCollegeName: string;
  percentageCGPA: string;
  courseApplyingFor: string;
  passingYear: number;
  parentName: string;
  parentRelation: string;
  parentPhone: string;
  parentEmail?: string;
  declaration: boolean;
}

export interface ApplicationWithUser {
  id: string;
  fullName: string;
  email: string;
  status: ApplicationStatus;
  courseApplyingFor: string;
  createdAt: Date;
  adminRemarks: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface DashboardStats {
  total: number;
  accepted: number;
  rejected: number;
  pending: number;
}
