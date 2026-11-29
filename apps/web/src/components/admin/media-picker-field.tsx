"use client";

import React, { useRef, useState } from "react";
import { Upload, FolderOpen, Trash2, X, Image as ImageIcon, Video } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { resolveMediaUrl } from "@/lib/site-config";
import { Button } from "@/components/ui/button";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { ThemeLoader } from "@/components/ui/theme-loader";

export interface LocalMediaItem {
  filename: string;
  folder: "images" | "videos";
  mediaType: "image" | "video";
  size: number;
  url: string;
  createdAt: string;
}

interface MediaPickerFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  acceptType?: "image" | "video" | "both";
  placeholder?: string;
}

export function MediaPickerField({
  label,
  value,
  onChange,
  acceptType = "image",
  placeholder = "Upload a file or paste https://... URL"
}: MediaPickerFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryItems, setLibraryItems] = useState<LocalMediaItem[]>([]);

  const acceptAttr =
    acceptType === "image"
      ? "image/*"
      : acceptType === "video"
        ? "video/mp4,video/webm,video/ogg,video/quicktime"
        : "image/*,video/mp4,video/webm,video/ogg,video/quicktime";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await apiClient.post("/media/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const uploadedUrl = res.data?.data?.url;
      if (uploadedUrl) {
        onChange(uploadedUrl);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to upload file to local folder.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    setLibraryLoading(true);
    setError(null);
    try {
      const res = await apiClient.get("/media");
      const all: LocalMediaItem[] = res.data?.data || [];
      setLibraryItems(
        acceptType === "both" ? all : all.filter((item) => item.mediaType === acceptType)
      );
    } catch {
      setError("Failed to load local media library.");
    } finally {
      setLibraryLoading(false);
    }
  };

  const handleDeleteMedia = async (item: LocalMediaItem) => {
    if (!confirm(`Delete "${item.filename}" from local uploads folder?`)) return;
    try {
      await apiClient.delete(`/media/${item.folder}/${item.filename}`);
      setLibraryItems((prev) => prev.filter((i) => i.url !== item.url));
      if (value === item.url) onChange("");
    } catch {
      setError("Could not delete media file.");
    }
  };

  const resolvedPreview = resolveMediaUrl(value);
  const isVideoValue =
    acceptType === "video" ||
    /\.(mp4|webm|ogg|mov)(\?|$)/i.test(value) ||
    value.startsWith("/uploads/videos/");

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase text-slate-700">{label}</label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
        />

        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={uploading}
            loadingText="Uploading..."
            onClick={() => inputRef.current?.click()}
            className="gap-1.5"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Local</span>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={openLibrary} className="gap-1.5">
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Library</span>
          </Button>
          {value && (
            <Button type="button" variant="outline" size="sm" onClick={() => onChange("")}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}

      {resolvedPreview && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 flex items-center gap-3">
          {isVideoValue ? (
            <video
              src={resolvedPreview}
              controls
              className="h-20 w-36 rounded-lg object-cover bg-black shrink-0"
            />
          ) : (
            <img
              src={resolvedPreview}
              alt="Selected media preview"
              className="h-20 w-32 rounded-lg object-cover border border-slate-200 shrink-0"
            />
          )}
          <div className="min-w-0 text-xs text-slate-600 break-all">
            <div className="font-semibold text-slate-800">Active Media</div>
            <div className="mt-0.5 font-mono text-[11px]">{value}</div>
          </div>
        </div>
      )}

      {/* Local Media Folder Modal */}
      {libraryOpen && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="animate-modal-pop w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Local Media Library</h3>
                <p className="text-xs text-slate-500">
                  Files stored locally in <code className="font-mono">uploads/{acceptType === "video" ? "videos" : "images"}</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <SmoothLoad
                loading={libraryLoading}
                fallback={
                  <div className="py-12 flex flex-col items-center justify-center gap-2.5 text-sm text-slate-500">
                    <ThemeLoader size="md" />
                    <span>Loading local files...</span>
                  </div>
                }
              >
                {() =>
                  libraryItems.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                      No local {acceptType === "both" ? "media" : acceptType} files uploaded yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {libraryItems.map((item) => (
                    <div
                      key={item.url}
                      className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col justify-between"
                    >
                      <div className="h-32 w-full bg-slate-200 overflow-hidden">
                        {item.mediaType === "video" ? (
                          <video
                            src={resolveMediaUrl(item.url)}
                            muted
                            className="h-full w-full object-cover bg-black"
                          />
                        ) : (
                          <img
                            src={resolveMediaUrl(item.url)}
                            alt={item.filename}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="p-3 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 truncate">
                          {item.mediaType === "video" ? (
                            <Video className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                          ) : (
                            <ImageIcon className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                          )}
                          <span className="truncate">{item.filename}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              onChange(item.url);
                              setLibraryOpen(false);
                            }}
                            className="flex-1"
                          >
                            Use File
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteMedia(item)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                    </div>
                  )
                }
              </SmoothLoad>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
