"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Database, MessageSquare, FileText, HelpCircle } from "lucide-react";

type Analytics = {
  faqCount: number;
  docCount: number;
  chunkCount: number;
  conversationCount: number;
  messageCount: number;
  topQuestions: { question: string; count: number }[];
};

export default function AiAnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    fetch("/api/admin/ai/analytics")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const cards = [
    { label: "FAQs", value: data?.faqCount ?? 0, icon: HelpCircle },
    { label: "Documents", value: data?.docCount ?? 0, icon: FileText },
    { label: "Embedding Chunks", value: data?.chunkCount ?? 0, icon: Database },
    { label: "Conversations", value: data?.conversationCount ?? 0, icon: MessageSquare },
    { label: "Messages", value: data?.messageCount ?? 0, icon: Bot },
  ];

  return (
    <DashboardShell role="ADMIN" userName="Admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Assistant Analytics</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track assistant usage and knowledge coverage.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">{card.label}</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                    </div>
                    <Icon className="h-5 w-5 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Top Student Questions</CardTitle>
          </CardHeader>
          <CardContent>
            {data?.topQuestions?.length ? (
              <div className="space-y-3">
                {data.topQuestions.map((item, idx) => (
                  <div key={`${item.question}-${idx}`} className="flex items-center justify-between rounded-lg border p-3 dark:border-gray-700">
                    <p className="text-sm text-gray-800 dark:text-gray-200">{item.question}</p>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No AI conversations yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
