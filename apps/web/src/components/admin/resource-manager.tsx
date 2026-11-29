"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { SmoothLoad } from "@/components/ui/smooth-load";

export interface FieldDef {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "date" | "checkbox" | "select" | "url" | "tags";
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  defaultValue?: any;
}

interface ResourceManagerProps {
  title: string;
  subtitle: string;
  endpoint: string;
  fields: FieldDef[];
  renderTitle: (item: any) => string;
  renderSubtitle?: (item: any) => string;
  renderBadges?: (item: any) => React.ReactNode;
}

function toInputValue(type: FieldDef["type"], raw: any) {
  if (raw === undefined || raw === null) {
    if (type === "checkbox") return false;
    if (type === "number") return 0;
    return "";
  }
  if (type === "date") {
    const str = String(raw);
    return str.includes("T") ? str.split("T")[0] : str.slice(0, 10);
  }
  if (type === "tags") {
    return Array.isArray(raw) ? raw.join("\n") : String(raw);
  }
  return raw;
}

function toPayloadValue(type: FieldDef["type"], raw: any) {
  if (type === "checkbox") return Boolean(raw);
  if (type === "number") return Number(raw) || 0;
  if (type === "tags") {
    return String(raw || "")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (type === "date") {
    return raw ? String(raw) : null;
  }
  return typeof raw === "string" ? raw.trim() || null : raw;
}

export function ResourceManager({
  title,
  subtitle,
  endpoint,
  fields,
  renderTitle,
  renderSubtitle,
  renderBadges
}: ResourceManagerProps) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get(`${endpoint}?scope=mine`);
      setItems(res.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || `Failed to load ${title.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  }, [endpoint, title]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreate = () => {
    const defaults: Record<string, any> = {};
    fields.forEach((f) => {
      defaults[f.name] = f.defaultValue ?? (f.type === "checkbox" ? false : f.type === "number" ? 0 : "");
    });
    setEditingId(null);
    setFormValues(defaults);
    setFormOpen(true);
    setError(null);
  };

  const openEdit = (item: any) => {
    const vals: Record<string, any> = {};
    fields.forEach((f) => {
      vals[f.name] = toInputValue(f.type, item[f.name]);
    });
    setEditingId(item.id);
    setFormValues(vals);
    setFormOpen(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload: Record<string, any> = {};
    fields.forEach((f) => {
      const val = toPayloadValue(f.type, formValues[f.name]);
      if (val !== null || f.type === "date" || f.type === "checkbox") {
        payload[f.name] = val;
      }
    });

    try {
      if (editingId) {
        const res = await apiClient.put(`${endpoint}/${editingId}`, payload);
        const updated = res.data?.data;
        setItems((prev) => prev.map((it) => (it.id === editingId ? updated || { ...it, ...payload } : it)));
      } else {
        const res = await apiClient.post(endpoint, payload);
        const created = res.data?.data;
        if (created) setItems((prev) => [created, ...prev]);
        else await loadItems();
      }
      setFormOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save entry.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this entry permanently?")) return;
    setDeletingId(id);
    try {
      await apiClient.delete(`${endpoint}/${id}`);
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete entry.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <Button size="md" onClick={openCreate} className="gap-1.5 self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          <span>Add Entry</span>
        </Button>
      </div>

      {error && (
        <div className="animate-fade-up mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Create / Edit Form Panel */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="animate-modal-pop mt-6 rounded-2xl border border-indigo-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">
              {editingId ? "Edit Entry" : "New Entry"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map((field) => {
              const fullWidth = field.type === "textarea" || field.type === "tags" || field.type === "checkbox";
              return (
                <div key={field.name} className={fullWidth ? "sm:col-span-2" : ""}>
                  {field.type === "checkbox" ? (
                    <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={Boolean(formValues[field.name])}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, [field.name]: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm font-semibold text-slate-800">{field.label}</span>
                    </label>
                  ) : (
                    <>
                      <label className="block text-xs font-semibold uppercase text-slate-700">
                        {field.label} {field.required ? "*" : ""}
                      </label>

                      {field.type === "select" ? (
                        <select
                          required={field.required}
                          value={formValues[field.name] ?? ""}
                          onChange={(e) =>
                            setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        >
                          {(field.options || []).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : field.type === "textarea" || field.type === "tags" ? (
                        <textarea
                          required={field.required}
                          rows={field.type === "tags" ? 3 : 4}
                          value={formValues[field.name] ?? ""}
                          onChange={(e) =>
                            setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                          }
                          placeholder={field.placeholder}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        />
                      ) : (
                        <input
                          type={field.type}
                          required={field.required}
                          value={formValues[field.name] ?? ""}
                          onChange={(e) =>
                            setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                          }
                          placeholder={field.placeholder}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        />
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100">
            <Button
              type="submit"
              size="md"
              loading={saving}
              loadingText="Saving..."
            >
              {editingId ? "Save Changes" : "Create Entry"}
            </Button>
            <Button type="button" variant="secondary" size="md" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="mt-6">
        <SmoothLoad loading={loading} fallback={<ListSkeleton count={4} />}>
          {() =>
            items.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 sm:p-14 text-center">
                <h3 className="text-base font-bold text-slate-800">No entries yet</h3>
                <p className="mt-1.5 text-sm text-slate-500">Click "Add Entry" above to create your first item.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-base break-words">{renderTitle(item)}</h3>
                        {renderBadges && renderBadges(item)}
                      </div>
                      {renderSubtitle && (
                        <p className="mt-1 text-xs sm:text-sm text-slate-500 break-words">{renderSubtitle(item)}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <Button variant="secondary" size="sm" onClick={() => openEdit(item)} className="gap-1">
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        loading={deletingId === item.id}
                        loadingText="Deleting..."
                        onClick={() => handleDelete(item.id)}
                        className="gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </SmoothLoad>
      </div>
    </div>
  );
}
