"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Navbar } from "./navbar";
import { logoutAction } from "@/actions/auth-actions";
import { AdmissionChatWidget } from "@/components/ai/admission-chat-widget";

interface DashboardShellProps {
  children: React.ReactNode;
  role: "ADMIN" | "STUDENT";
  userName: string;
}

export function DashboardShell({ children, role, userName }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logoutAction();
    window.location.href = "/login";
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />
      <div className="flex flex-1 flex-col">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          userName={userName}
          userRole={role === "ADMIN" ? "Administrator" : "Student"}
        />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
      {role === "STUDENT" && <AdmissionChatWidget />}
    </div>
  );
}
