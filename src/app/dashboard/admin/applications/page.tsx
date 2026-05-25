"use client";

import { useState, useEffect, useRef } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { Modal } from "@/components/ui/modal";
import { TableSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Search, Download, Eye, CheckCircle, XCircle, FileText } from "lucide-react";
import toast from "react-hot-toast";
import { formatDisplayDate } from "@/utils/format-date";

interface Application {
  id: string;
  fullName: string;
  email: string;
  status: string;
  courseApplyingFor: string;
  adminRemarks: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
  phoneNumber?: string;
  schoolCollegeName?: string;
  percentageCGPA?: string;
  passingYear?: number;
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState<"ACCEPTED" | "REJECTED">("ACCEPTED");
  const [remarks, setRemarks] = useState("");
  const loadingRef = useRef(false);

  const loadApplications = () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "10",
      ...(search && { search }),
      ...(statusFilter !== "ALL" && { status: statusFilter }),
    });
    fetch(`/api/admin/applications?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setApplications(data.applications || []);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);
      })
      .catch(() => {
        setApplications([]);
      })
      .finally(() => {
        setLoading(false);
        loadingRef.current = false;
      });
  };

  // Fetch on mount and when filters change
  useEffect(() => {
    loadApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, statusFilter]);

  const handleAction = async () => {
    if (!selectedApp) return;

    const res = await fetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicationId: selectedApp.id,
        status: actionType,
        remarks,
      }),
    });

    if (res.ok) {
      toast.success(`Application ${actionType === "ACCEPTED" ? "accepted" : "rejected"} successfully`);
      setShowActionModal(false);
      setSelectedApp(null);
      setRemarks("");
      loadApplications();
    } else {
      toast.error("Failed to update application");
    }
  };

  const exportCSV = async () => {
    const res = await fetch("/api/admin/applications/export");
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "applications.csv";
      a.click();
      toast.success("Exported to CSV");
    }
  };

  const statusOptions = [
    { value: "ALL", label: "All Status" },
    { value: "PENDING", label: "Pending" },
    { value: "ACCEPTED", label: "Accepted" },
    { value: "REJECTED", label: "Rejected" },
  ];

  const statusBadgeVariant = (status: string) =>
    status === "ACCEPTED" ? "success" : status === "REJECTED" ? "danger" : "warning";

  return (
    <DashboardShell role="ADMIN" userName="Admin">
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Applications</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{total} total applications</p>
          </div>
          <Button variant="outline" onClick={exportCSV} className="w-full sm:w-auto">
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </div>

        <Card className="p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 h-11 sm:h-10 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white dark:border-gray-600"
              />
            </div>
            <Select
              options={statusOptions}
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full sm:w-44"
            />
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          {loading ? (
            <div className="p-6">
              <TableSkeleton rows={5} />
            </div>
          ) : applications.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-12 w-12" />}
              title="No applications found"
              description={search || statusFilter !== "ALL" ? "Try adjusting your search or filters" : "No applications have been submitted yet"}
            />
          ) : (
            <>
              {/* Desktop table - hidden on mobile */}
              <div className="hidden sm:block">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeaderCell>Applicant</TableHeaderCell>
                      <TableHeaderCell>Course</TableHeaderCell>
                      <TableHeaderCell>Status</TableHeaderCell>
                      <TableHeaderCell>Date</TableHeaderCell>
                      <TableHeaderCell>Actions</TableHeaderCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {applications.map((app) => (
                      <TableRow key={app.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{app.fullName}</p>
                            <p className="text-xs text-gray-500">{app.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>{app.courseApplyingFor}</TableCell>
                        <TableCell>
                          <Badge variant={statusBadgeVariant(app.status)}>
                            {app.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {formatDisplayDate(app.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => { setSelectedApp(app); setShowDetail(true); }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {app.status === "PENDING" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-green-600 hover:text-green-700"
                                  onClick={() => { setSelectedApp(app); setActionType("ACCEPTED"); setShowActionModal(true); }}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700"
                                  onClick={() => { setSelectedApp(app); setActionType("REJECTED"); setShowActionModal(true); }}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile card view - shown only on mobile */}
              <div className="sm:hidden divide-y divide-gray-200 dark:divide-gray-700">
                {applications.map((app) => (
                  <div key={app.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 dark:text-white truncate">{app.fullName}</p>
                        <p className="text-xs text-gray-500 truncate">{app.email}</p>
                      </div>
                      <Badge variant={statusBadgeVariant(app.status)} className="shrink-0">
                        {app.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">{app.courseApplyingFor}</span>
                      <span className="text-gray-400 text-xs">{formatDisplayDate(app.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => { setSelectedApp(app); setShowDetail(true); }}
                      >
                        <Eye className="mr-1.5 h-3.5 w-3.5" /> View
                      </Button>
                      {app.status === "PENDING" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-green-600 border-green-200 hover:bg-green-50 dark:border-green-800 dark:hover:bg-green-900/20"
                            onClick={() => { setSelectedApp(app); setActionType("ACCEPTED"); setShowActionModal(true); }}
                          >
                            <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> Accept
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                            onClick={() => { setSelectedApp(app); setActionType("REJECTED"); setShowActionModal(true); }}
                          >
                            <XCircle className="mr-1.5 h-3.5 w-3.5" /> Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </Card>
      </div>

      <Modal isOpen={showDetail} onClose={() => setShowDetail(false)} title="Application Details" className="max-w-2xl">
        {selectedApp && (
          <div className="space-y-3 sm:space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Full Name</p>
                <p className="text-sm sm:text-base font-medium break-words">{selectedApp.fullName}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Email</p>
                <p className="text-sm sm:text-base font-medium break-words">{selectedApp.email}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Phone</p>
                <p className="text-sm sm:text-base font-medium">{selectedApp.phoneNumber}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Course</p>
                <p className="text-sm sm:text-base font-medium">{selectedApp.courseApplyingFor}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-500">School/College</p>
                <p className="text-sm sm:text-base font-medium break-words">{selectedApp.schoolCollegeName}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Percentage/CGPA</p>
                <p className="text-sm sm:text-base font-medium">{selectedApp.percentageCGPA}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Passing Year</p>
                <p className="text-sm sm:text-base font-medium">{selectedApp.passingYear}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Status</p>
                <Badge variant={selectedApp.status === "ACCEPTED" ? "success" : selectedApp.status === "REJECTED" ? "danger" : "warning"}>
                  {selectedApp.status}
                </Badge>
              </div>
            </div>
            {selectedApp.adminRemarks && (
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Admin Remarks</p>
                <p className="text-xs sm:text-sm mt-1 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">{selectedApp.adminRemarks}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal isOpen={showActionModal} onClose={() => setShowActionModal(false)} title={actionType === "ACCEPTED" ? "Accept Application" : "Reject Application"}>
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {actionType === "ACCEPTED"
              ? "Are you sure you want to accept this application?"
              : "Are you sure you want to reject this application?"}
          </p>
          <Input
            label="Remarks (optional)"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Add remarks..."
          />
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <Button variant="secondary" onClick={() => setShowActionModal(false)} className="w-full sm:w-auto min-h-[44px]">Cancel</Button>
            <Button variant={actionType === "ACCEPTED" ? "primary" : "danger"} onClick={handleAction} className="w-full sm:w-auto min-h-[44px]">
              {actionType === "ACCEPTED" ? "Accept" : "Reject"}
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardShell>
  );
}
