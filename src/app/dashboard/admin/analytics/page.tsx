"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CardSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { BarChart3, TrendingUp, Users, FileCheck, XCircle, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function AnalyticsPage() {
  const [stats, setStats] = useState<{ total: number; accepted: number; rejected: number; pending: number } | null>(null);
  const [monthlyData, setMonthlyData] = useState<{ month: string; total: number; accepted: number; rejected: number; pending: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/admin/applications/monthly").then((r) => r.json()),
    ]).then(([statsData, monthly]) => {
      setStats(statsData);
      setMonthlyData(monthly);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardShell role="ADMIN" userName="Admin">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Analytics</h1>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
          </div>
        </div>
      </DashboardShell>
    );
  }

  const statCards = [
    { label: "Total", value: stats?.total ?? 0, icon: Users, color: "text-blue-600" },
    { label: "Accepted", value: stats?.accepted ?? 0, icon: FileCheck, color: "text-green-600" },
    { label: "Rejected", value: stats?.rejected ?? 0, icon: XCircle, color: "text-red-600" },
    { label: "Pending", value: stats?.pending ?? 0, icon: Clock, color: "text-yellow-600" },
  ];

  return (
    <DashboardShell role="ADMIN" userName="Admin">
      <div className="space-y-4 sm:space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Application trends and statistics</p>
        </div>

        <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.label}>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm text-gray-500 truncate">{s.label}</p>
                      <p className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">{s.value}</p>
                    </div>
                    <Icon className={`h-5 w-5 sm:h-6 sm:w-6 shrink-0 ${s.color}`} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader className="p-4 sm:p-6 pb-0">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" /> Monthly Applications
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {monthlyData.length > 0 ? (
              <div className="h-60 sm:h-72 lg:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9CA3AF" tick={{ fontSize: 10 }} />
                    <YAxis stroke="#9CA3AF" tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1F2937",
                        border: "1px solid #374151",
                        borderRadius: "8px",
                        color: "#F9FAFB",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Bar dataKey="total" fill="#3B82F6" name="Total" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="accepted" fill="#22C55E" name="Accepted" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="rejected" fill="#EF4444" name="Rejected" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={<TrendingUp className="h-10 w-10 sm:h-12 sm:w-12" />}
                title="No data yet"
                description="Monthly statistics will appear once applications are submitted"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
