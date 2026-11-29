"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MailOpen, Mail, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { SmoothLoad } from "@/components/ui/smooth-load";

interface ContactMsg {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get("/contact");
      setMessages(res.data?.data || []);
    } catch {
      setError("Failed to load contact messages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const toggleRead = async (msg: ContactMsg) => {
    try {
      await apiClient.put(`/contact/${msg.id}`, { read: !msg.read });
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: !m.read } : m)));
    } catch {
      setError("Could not update message status.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this message?")) return;
    setDeletingId(id);
    try {
      await apiClient.delete(`/contact/${id}`);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch {
      setError("Could not delete message.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Contact Inbox</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review inquiries submitted through your public Contact page.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      <SmoothLoad loading={loading} fallback={<ListSkeleton count={3} />}>
        {() =>
          messages.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
              <h3 className="text-base font-bold text-slate-800">Inbox is empty</h3>
              <p className="mt-1 text-sm text-slate-500">Messages sent via the Contact form will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border p-5 sm:p-6 shadow-sm transition-colors ${
                msg.read ? "border-slate-200 bg-white" : "border-indigo-300 bg-indigo-50/30"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">{msg.subject}</h2>
                    {!msg.read && (
                      <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        Unread
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 break-all">
                    From <span className="font-semibold text-slate-700">{msg.name}</span> ({msg.email}) •{" "}
                    {new Date(msg.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                  <Button variant="secondary" size="sm" onClick={() => toggleRead(msg)} className="gap-1.5">
                    {msg.read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                    <span>{msg.read ? "Mark Unread" : "Mark Read"}</span>
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={deletingId === msg.id}
                    onClick={() => handleDelete(msg.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {msg.message}
              </p>
            </div>
          ))}
            </div>
          )
        }
      </SmoothLoad>
    </div>
  );
}
