"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FileText, Clock, CheckCircle, XCircle, AlertCircle, ArrowRight } from "lucide-react";
import ApplicationFormModal from "./application-form";
import { formatDisplayDate } from "@/utils/format-date";

interface Application {
  id: string;
  fullName: string;
  email: string;
  status: string;
  courseApplyingFor: string;
  adminRemarks: string | null;
  createdAt: Date;
  dateOfBirth?: Date | string;
  gender?: string;
  phoneNumber?: string;
  address?: string;
  schoolCollegeName?: string;
  percentageCGPA?: string;
  passingYear?: number;
  parentName?: string;
  parentRelation?: string;
  parentPhone?: string;
  parentEmail?: string | null;
  documents: unknown[];
}

interface StudentDashboardProps {
  application: Application | null;
  userEmail: string;
}

export function StudentDashboard({ application, userEmail }: StudentDashboardProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);

  const canEdit = !application || application.status === "REJECTED";

  const statusConfig = {
    PENDING: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-50 dark:bg-yellow-900/20", label: "Pending Review" },
    ACCEPTED: { icon: CheckCircle, color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/20", label: "Accepted" },
    REJECTED: { icon: XCircle, color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20", label: "Rejected" },
  };

  const status = application ? statusConfig[application.status as keyof typeof statusConfig] : null;

  if (!application) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Student Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">Submit your admission application</p>
        </div>
        <Card>
          <EmptyState
            icon={<FileText className="h-12 w-12" />}
            title="No Application Yet"
            description="Start your admission journey by submitting your application form."
            action={
              <Button onClick={() => setShowForm(true)}>
                Apply Now <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            }
          />
        </Card>
        {showForm && <ApplicationFormModal isOpen={showForm} onClose={() => { setShowForm(false); router.refresh(); }} email={userEmail} />}
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Student Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track your application status</p>
        </div>
        {canEdit && (
          <Button onClick={() => setShowForm(true)} className="w-full sm:w-auto">
            {application.status === "REJECTED" ? "Re-apply" : "Edit Application"}
          </Button>
        )}
      </div>

      <div className={`rounded-xl border p-4 sm:p-6 ${status?.bg}`}>
        <div className="flex items-center gap-3 sm:gap-4">
          <div className={`${status?.color} shrink-0`}>
            {status?.icon && <status.icon className="h-6 w-6 sm:h-8 sm:w-8" />}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-lg font-semibold text-gray-900 dark:text-white">
              Application {status?.label}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
              Submitted on {formatDisplayDate(application.createdAt)}
            </p>
          </div>
          <div className="shrink-0">
            <Badge
              variant={
                application.status === "ACCEPTED" ? "success" :
                application.status === "REJECTED" ? "danger" : "warning"
              }
            >
              {application.status}
            </Badge>
          </div>
        </div>
      </div>

      {application.adminRemarks && (
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" /> Admin Remarks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 dark:text-gray-300">{application.adminRemarks}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Application Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailItem label="Full Name" value={application.fullName} />
            <DetailItem label="Email" value={application.email} />
            <DetailItem label="Course Applying For" value={application.courseApplyingFor} />
            <DetailItem label="Status" value={application.status} />
          </dl>
        </CardContent>
      </Card>

      {showForm && <ApplicationFormModal isOpen={showForm} onClose={() => { setShowForm(false); router.refresh(); }} email={userEmail} editData={application} />}
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 dark:text-white">{value}</dd>
    </div>
  );
}
