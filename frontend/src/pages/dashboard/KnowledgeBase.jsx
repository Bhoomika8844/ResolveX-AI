
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Upload,
  FileText,
  File,
  Trash2,
  RefreshCw,
  Search,
  Database,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileUp,
} from "lucide-react";

import { apiRequest } from "../../services/api";

export default function KnowledgeBase() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/api/knowledge/");

      setDocuments(response.documents || []);
    } catch (err) {
      setError(err.message || "Failed to load documents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["pdf", "txt"].includes(extension)) {
      setError("Only PDF and TXT files are supported.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Maximum file size is 10 MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("file", file);

      await apiRequest("/api/knowledge/upload", {
        method: "POST",
        body: formData,
      });

      setMessage("Document uploaded and indexed successfully.");

      await fetchDocuments();
    } catch (err) {
      setError(err.message || "Document upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleDelete = async (documentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(documentId);
      setError("");
      setMessage("");

      await apiRequest(`/api/knowledge/${documentId}`, {
        method: "DELETE",
      });

      setMessage("Document deleted successfully.");

      await fetchDocuments();
    } catch (err) {
      setError(err.message || "Could not delete document.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredDocuments = documents.filter((document) =>
    document.name.toLowerCase().includes(search.toLowerCase())
  );

  const formatSize = (bytes) => {
    if (!bytes) return "0 KB";

    return bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="space-y-7 text-slate-800">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-indigo-600">
            <BookOpen size={17} />
            AI Knowledge Management
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Knowledge Base
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage policy documents used by ResolveX AI for contextual responses.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Upload size={18} />
          )}
          {uploading ? "Uploading..." : "Upload Document"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {/* Alerts */}
      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Documents</p>
            <FileText className="text-indigo-600" size={21} />
          </div>

          <h2 className="mt-3 text-3xl font-bold">
            {documents.length}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Uploaded knowledge files
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">PDF Documents</p>
            <File className="text-red-500" size={21} />
          </div>

          <h2 className="mt-3 text-3xl font-bold">
            {documents.filter((doc) => doc.type === "PDF").length}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            PDF knowledge sources
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Text Documents</p>
            <Database className="text-emerald-600" size={21} />
          </div>

          <h2 className="mt-3 text-3xl font-bold">
            {documents.filter((doc) => doc.type === "TXT").length}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Text knowledge sources
          </p>
        </div>

      </div>

      {/* Document section */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Uploaded Documents
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Documents available to the knowledge retrieval system.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search documents..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 sm:w-56"
              />
            </div>

            <button
              onClick={fetchDocuments}
              disabled={loading}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              title="Refresh"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <Loader2 className="animate-spin" size={20} />
            Loading documents...
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="rounded-2xl bg-indigo-50 p-4">
              <FileUp size={30} className="text-indigo-600" />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              {search ? "No matching documents" : "No documents uploaded"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Upload PDF or TXT policy documents to provide relevant context
              for your AI support agents.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {filteredDocuments.map((document) => (
              <div
                key={document.id}
                className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="rounded-xl bg-indigo-50 p-3">
                    <FileText className="text-indigo-600" size={23} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-800">
                      {document.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {document.type} · {formatSize(document.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                    Indexed
                  </span>

                  <button
                    onClick={() => handleDelete(document.id)}
                    disabled={deletingId === document.id}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                    title="Delete document"
                  >
                    {deletingId === document.id ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </div>
              </div>
            ))}

          </div>
        )}
      </div>

      {/* Information */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
        <div className="flex items-start gap-3">
          <Database className="mt-1 text-indigo-600" size={21} />

          <div>
            <h3 className="font-semibold text-slate-800">
              Powered by Retrieval-Augmented Generation
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              ResolveX uses document chunking, Hugging Face embeddings and
              ChromaDB vector search to retrieve relevant policy information
              before generating customer support responses.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
