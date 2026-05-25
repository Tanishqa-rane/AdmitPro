"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Faq = {
  id: string;
  question: string;
  answer: string;
  published: boolean;
  sortOrder: number;
};

type Doc = {
  id: string;
  title: string;
  content: string;
  category: string;
};

export default function AiTrainingPage() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);

  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [docTitle, setDocTitle] = useState("");
  const [docContent, setDocContent] = useState("");
  const [docCategory, setDocCategory] = useState("GENERAL");

  const loadData = async () => {
    setLoading(true);
    try {
      const [faqRes, docRes] = await Promise.all([
        fetch("/api/admin/ai/faqs"),
        fetch("/api/admin/ai/documents"),
      ]);
      setFaqs(await faqRes.json());
      setDocs(await docRes.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addFaq = async () => {
    if (!faqQuestion.trim() || !faqAnswer.trim()) return;
    await fetch("/api/admin/ai/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: faqQuestion, answer: faqAnswer }),
    });
    setFaqQuestion("");
    setFaqAnswer("");
    loadData();
  };

  const addDoc = async () => {
    if (!docTitle.trim() || !docContent.trim()) return;
    await fetch("/api/admin/ai/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: docTitle, content: docContent, category: docCategory }),
    });
    setDocTitle("");
    setDocContent("");
    setDocCategory("GENERAL");
    loadData();
  };

  const deleteFaq = async (id: string) => {
    await fetch(`/api/admin/ai/faqs/${id}`, { method: "DELETE" });
    loadData();
  };

  const deleteDoc = async (id: string) => {
    await fetch(`/api/admin/ai/documents/${id}`, { method: "DELETE" });
    loadData();
  };

  const triggerReindex = async () => {
    await fetch("/api/admin/ai/reindex", { method: "POST" });
    loadData();
  };

  return (
    <DashboardShell role="ADMIN" userName="Admin">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Training Panel</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Manage FAQs, admission data, and assistant knowledge base.
            </p>
          </div>
          <Button onClick={triggerReindex} variant="outline" className="dark:text-white">Reindex Knowledge</Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Add FAQ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                label="Question"
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                placeholder="What is the eligibility criteria?"
              />
              <textarea
                className="min-h-28 w-full rounded-lg border border-gray-300 bg-white p-3 text-sm dark:border-gray-600 dark:bg-gray-800"
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                placeholder="Provide concise official answer..."
              />
              <Button onClick={addFaq}>Save FAQ</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Add Admission Document</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                label="Title"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="Admission Guidelines 2026"
              />
              <select
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-800"
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
              >
                <option value="GUIDELINE">Guideline</option>
                <option value="ELIGIBILITY">Eligibility</option>
                <option value="FEES">Fees</option>
                <option value="DATES">Important Dates</option>
                <option value="HOSTEL">Hostel</option>
                <option value="PLACEMENT">Placement</option>
                <option value="COURSE">Course</option>
                <option value="GENERAL">General</option>
              </select>
              <textarea
                className="min-h-28 w-full rounded-lg border border-gray-300 bg-white p-3 text-sm dark:border-gray-600 dark:bg-gray-800"
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
                placeholder="Paste guidelines, fee details, dates, hostel info..."
              />
              <Button onClick={addDoc}>Save Document</Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>FAQs ({faqs.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-gray-500">Loading...</p>
              ) : faqs.length ? (
                <div className="space-y-3">
                  {faqs.map((faq) => (
                    <div key={faq.id} className="rounded-lg border p-3 dark:border-gray-700">
                      <p className="font-medium text-gray-900 dark:text-white">{faq.question}</p>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{faq.answer}</p>
                      <div className="mt-2">
                        <Button size="sm" variant="danger" onClick={() => deleteFaq(faq.id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No FAQs added yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Knowledge Documents ({docs.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-gray-500">Loading...</p>
              ) : docs.length ? (
                <div className="space-y-3">
                  {docs.map((doc) => (
                    <div key={doc.id} className="rounded-lg border p-3 dark:border-gray-700">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {doc.title} <span className="text-xs text-gray-500">({doc.category})</span>
                      </p>
                      <p className="mt-1 line-clamp-3 text-sm text-gray-600 dark:text-gray-300">{doc.content}</p>
                      <div className="mt-2">
                        <Button size="sm" variant="danger" onClick={() => deleteDoc(doc.id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No documents added yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
