"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FileText, Edit3 } from "lucide-react";
import { useRouter } from "next/navigation";
import ApplicationFormModal from "./application-form";
import { formatDisplayDate } from "@/utils/format-date";

interface Application {
  id: string;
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
  parentEmail: string | null;
  status: string;
  adminRemarks: string | null;
  documents: unknown[];
}

export function StudentApplicationView({ application }: { application: Application | null }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);

  if (!application) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Application</h1>
        <Card>
          <EmptyState
            icon={<FileText className="h-12 w-12" />}
            title="No Application Found"
            description="You haven't submitted an application yet."
            action={
              <Button onClick={() => setShowForm(true)}>Start Application</Button>
            }
          />
        </Card>
        {showForm && <ApplicationFormModal isOpen={showForm} onClose={() => { setShowForm(false); router.refresh(); }} email="" />}
      </div>
    );
  }

  const canEdit = application.status === "REJECTED";

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">My Application</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Application details and status</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Badge
            variant={
              application.status === "ACCEPTED" ? "success" :
              application.status === "REJECTED" ? "danger" : "warning"
            }
            className="text-xs sm:text-sm px-2.5 sm:px-3 py-1"
          >
            {application.status}
          </Badge>
          {canEdit && (
            <Button variant="outline" onClick={() => setShowForm(true)} className="min-h-[40px]">
              <Edit3 className="mr-1.5 sm:mr-2 h-4 w-4" /> <span className="hidden xs:inline">Edit</span>
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <DetailItem label="Full Name" value={application.fullName} />
            <DetailItem label="Date of Birth" value={formatDisplayDate(application.dateOfBirth)} />
            <DetailItem label="Gender" value={application.gender} />
            <DetailItem label="Email" value={application.email} />
            <DetailItem label="Phone" value={application.phoneNumber} />
            <DetailItem label="Address" value={application.address} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">Academic Details</CardTitle>
        </CardHeader>
        <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <DetailItem label="School/College" value={application.schoolCollegeName} />
            <DetailItem label="Percentage/CGPA" value={application.percentageCGPA} />
            <DetailItem label="Course" value={application.courseApplyingFor} />
            <DetailItem label="Passing Year" value={application.passingYear.toString()} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">Parent/Guardian Details</CardTitle>
        </CardHeader>
        <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <DetailItem label="Name" value={application.parentName} />
            <DetailItem label="Relation" value={application.parentRelation} />
            <DetailItem label="Phone" value={application.parentPhone} />
            <DetailItem label="Email" value={application.parentEmail || "N/A"} />
          </dl>
        </CardContent>
      </Card>

      {application.adminRemarks && (
        <Card className="border-yellow-200 dark:border-yellow-800">
          <CardHeader>
            <CardTitle className="text-yellow-600">Admin Remarks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 dark:text-gray-300">{application.adminRemarks}</p>
          </CardContent>
        </Card>
      )}

      {showForm && (
        <ApplicationFormModal
          isOpen={showForm}
          onClose={() => { setShowForm(false); router.refresh(); }}
          email={application.email}
          editData={application}
        />
      )}
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 dark:text-white mt-1">{value}</dd>
    </div>
  );
}
