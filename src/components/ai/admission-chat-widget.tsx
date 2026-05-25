"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, MessageCircle, Send, X, Mic, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export function AdmissionChatWidget() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [language, setLanguage] = useState("English");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I can help with admission information like eligibility, fees, dates, hostel, courses, and documents.",
    },
  ]);

  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/ai/suggested-questions")
      .then((r) => r.json())
      .then((data) => setSuggestions(data.questions ?? []))
      .catch(() => setSuggestions([]));
  }, []);

  useEffect(() => {
    if (!conversationId) return;
    fetch(`/api/ai/conversations/${conversationId}/messages`)
      .then((r) => r.json())
      .then((data: Message[]) => {
        if (!Array.isArray(data) || !data.length) return;
        setMessages((prev) => {
          const nonWelcome = prev.filter((m) => m.id !== "welcome");
          if (nonWelcome.length > 0) return prev;
          return [prev[0], ...data.map((m) => ({ id: m.id, role: m.role, content: m.content }))];
        });
      })
      .catch(() => null);
  }, [conversationId]);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  const typedPlaceholder = useMemo(() => {
    if (language === "Hindi") return "Admission se related sawal poochiye...";
    if (language === "Bengali") return "ভর্তি সম্পর্কিত প্রশ্ন করুন...";
    return "Ask your admission question...";
  }, [language]);

  const startVoiceInput = () => {
    const w = window as unknown as {
      webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: { transcript: string }[][] }) => void; start: () => void };
      SpeechRecognition?: new () => { lang: string; onresult: (e: { results: { transcript: string }[][] }) => void; start: () => void };
    };
    const Cls = w.webkitSpeechRecognition || w.SpeechRecognition;
    if (!Cls) return;
    const recog = new Cls();
    recog.lang = language === "Hindi" ? "hi-IN" : language === "Bengali" ? "bn-IN" : "en-IN";
    recog.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setInput(transcript);
    };
    recog.start();
  };

  const downloadConversation = () => {
    const content = messages.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `admission-chat-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const sendMessage = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: language === "English" ? trimmed : `[Answer in ${language}] ${trimmed}`,
          conversationId,
        }),
      });

      const data = (await response.json()) as {
        answer?: string;
        conversationId?: string;
      };

      if (data.conversationId) setConversationId(data.conversationId);

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer || "Please contact the admission office for accurate information.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Please contact the admission office for accurate information.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 rounded-full bg-blue-600 p-4 text-white shadow-lg hover:bg-blue-700"
          aria-label="Open admission assistant"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[70vh] w-[92vw] max-w-md flex-col rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between rounded-t-2xl bg-blue-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">Admission Assistant</p>
                <p className="text-xs text-blue-100">Official institute information only</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex items-center justify-between border-b px-3 py-2 dark:border-gray-700">
            <select
              className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-600 dark:bg-gray-800"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Bengali</option>
            </select>
            <Button variant="ghost" size="sm" onClick={downloadConversation}>
              <Download className="mr-1 h-4 w-4" /> Export
            </Button>
          </div>

          <div ref={scrollerRef} className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "text-right" : "text-left"}>
                <div
                  className={
                    m.role === "user"
                      ? "ml-auto inline-block max-w-[85%] rounded-xl bg-blue-600 px-3 py-2 text-sm text-white"
                      : "inline-block max-w-[85%] rounded-xl bg-gray-100 px-3 py-2 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                  }
                >
                  {m.content || (loading ? "..." : "")}
                </div>
              </div>
            ))}

            {loading && !messages[messages.length - 1]?.content && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-gray-100 px-3 py-2 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500 [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500 [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500" />
              </div>
            )}
          </div>

          {suggestions.length > 0 && !loading && (
            <div className="flex flex-wrap gap-2 border-t p-3 dark:border-gray-700">
              {suggestions.slice(0, 3).map((q, i) => (
                <button
                  key={`${q}-${i}`}
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            className="flex items-center gap-2 border-t p-3 dark:border-gray-700"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={typedPlaceholder} />
            <Button type="button" variant="outline" onClick={startVoiceInput}>
              <Mic className="h-4 w-4" />
            </Button>
            <Button type="submit" loading={loading}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
