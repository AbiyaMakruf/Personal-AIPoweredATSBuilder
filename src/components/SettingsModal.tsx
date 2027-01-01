"use client";

import React, { useState } from "react";
import {
  KeyRound,
  Download,
  Upload,
  ShieldCheck,
  Activity,
  Check,
  X,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { BackupPayload } from "@/types/resume";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  localApiKey: string;
  hasServerApiKey: boolean;
  maskedServerApiKey: string;
  onSaveApiKey: (apiKey: string, persistToServer: boolean) => Promise<void>;
  onExportBackup: () => Promise<void>;
  onImportBackup: (payload: BackupPayload) => Promise<void>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  localApiKey,
  hasServerApiKey,
  maskedServerApiKey,
  onSaveApiKey,
  onExportBackup,
  onImportBackup,
}) => {
  const [keyInput, setKeyInput] = useState(localApiKey);
  const [showKey, setShowKey] = useState(false);
  const [persistServer, setPersistServer] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  React.useEffect(() => {
    setKeyInput(localApiKey);
  }, [localApiKey]);

  if (!isOpen) return null;

  const handleTestKey = async () => {
    const keyToTest = keyInput.trim();
    if (!keyToTest && !hasServerApiKey) {
      setTestResult({
        success: false,
        message: "Masukkan Gemini API Key terlebih dahulu untuk diuji.",
      });
      return;
    }

    setIsTestingKey(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "test-key",
          apiKey: keyToTest || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setTestResult({
          success: false,
          message: data.error || data.message || "Gagal menguji Gemini API Key.",
          latencyMs: data.latencyMs,
        });
      } else {
        setTestResult({
          success: true,
          message: data.message || "Gemini API Key valid dan siap digunakan!",
          latencyMs: data.latencyMs,
        });
      }
    } catch (err) {
      setTestResult({
        success: false,
        message:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menghubungi server.",
      });
    } finally {
      setIsTestingKey(false);
    }
  };

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveApiKey(keyInput.trim(), persistServer);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportSuccess(false);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      if (!parsed.masterProfile) {
        throw new Error("Invalid backup file: missing masterProfile object.");
      }
      await onImportBackup(parsed);
      setImportSuccess(true);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Failed to import JSON backup."
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Privacy, Gemini API Key & Data Backup
              </h2>
              <p className="text-xs text-slate-500">
                100% Self-Hosted SQLite + Encrypted Local Storage
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gemini API Key Section */}
        <form onSubmit={handleSaveKey} className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
              Google Gemini API Key
            </label>
            {hasServerApiKey && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
                Active Key: {maskedServerApiKey}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Menjalankan ekstraksi multimodal CV lama, penerjemahan Bahasa Indonesia → English,
            optimasi bullet point formula XYZ, dan 1-Click JD Tailoring.
            Menggunakan model standar <strong>gemini-3.1-flash-lite</strong> (ultra-cepat, hemat token, dan latensi sub-detik).
            Dapatkan API key gratis di{" "}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-indigo-600 font-medium underline hover:text-indigo-700"
            >
              Google AI Studio
            </a>
            .
          </p>

          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none transition shadow-2xs"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showKey ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={persistServer}
              onChange={(e) => setPersistServer(e.target.checked)}
              className="accent-indigo-600 rounded"
            />
            Also persist key in local self-hosted SQLite database (in addition
            to encoded browser localStorage)
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleTestKey}
              disabled={isTestingKey || (!keyInput.trim() && !hasServerApiKey)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
            >
              {isTestingKey ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
              ) : (
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
              )}
              <span>{isTestingKey ? "Menguji API Key..." : "Uji API Key (Ping)"}</span>
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition cursor-pointer"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : savedSuccess ? (
                <Check className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <KeyRound className="w-3.5 h-3.5" />
              )}
              <span>{savedSuccess ? "API Key Saved!" : "Save API Key"}</span>
            </button>
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 transition-all ${
                testResult.success
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-rose-50 border-rose-200 text-rose-900"
              }`}
            >
              {testResult.success ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 leading-relaxed">
                <div className="font-semibold mb-0.5">
                  {testResult.success
                    ? "✓ Hasil Pengujian: Sukses"
                    : "✕ Hasil Pengujian: Gagal"}
                  {testResult.latencyMs ? ` (${testResult.latencyMs} ms)` : null}
                </div>
                <p className="text-[11px] opacity-90">{testResult.message}</p>
              </div>
            </div>
          )}
        </form>

        {/* Full JSON Backup Export / Import */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Full Career Database Backup (JSON)
          </h3>
          <p className="text-xs text-slate-500">
            Export your entire Master Career Profile, all Tailored CV versions,
            Cover Letters, and Job Application Tracker history into a portable
            JSON file.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onExportBackup}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition cursor-pointer shadow-2xs"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              Export All Data (.JSON)
            </button>

            <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition cursor-pointer shadow-2xs">
              <Upload className="w-4 h-4 text-indigo-600" />
              Import Backup (.JSON)
              <input
                type="file"
                accept=".json"
                onChange={handleFileImport}
                className="hidden"
              />
            </label>
          </div>

          {importError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {importError}
            </div>
          )}

          {importSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              ✓ Backup successfully restored!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
