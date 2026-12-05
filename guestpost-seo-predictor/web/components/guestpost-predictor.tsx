"use client";

import { useEffect, useState } from "react";
import { BarChart3, Clock, FileCheck2, ShieldAlert } from "lucide-react";
import { fetchMetadata, predictPitch } from "@/lib/api";
import { NICHES } from "@/lib/feature-extractor";
import type { MetadataResponse, PredictRequest, PredictResponse } from "@/lib/types";
import MonitoringPanel from "./monitoring-panel";
import PitchForm from "./pitch-form";
import PredictionResult from "./prediction-result";

interface HistoryEntry {
  id: number;
  title: string;
  niche: string;
  acceptanceStatus: string;
  engagementTier: string;
  input: PredictRequest;
  response: PredictResponse;
}

const DEFAULT_FORM: PredictRequest = {
  title: "",
  body_text: "",
  niche: NICHES[0],
  target_keyword: "",
  internal_links: 2,
  external_authority_links: 3,
  promotional_backlinks: 1,
  has_author_bio: true,
  meta_description_present: true,
};

export default function GuestPostPredictor() {
  const [activeTab, setActiveTab] = useState<"screener" | "monitoring">(
    "screener"
  );
  const [formData, setFormData] = useState<PredictRequest>(DEFAULT_FORM);
  const [metadata, setMetadata] = useState<MetadataResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [submittedInput, setSubmittedInput] = useState<PredictRequest | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [refreshSignal, setRefreshSignal] = useState(0);

  useEffect(() => {
    fetchMetadata()
      .then((m) => setMetadata(m))
      .catch(() => {
        // Fallback to static niches if API metadata fetch is temporarily unavailable
      });
  }, []);

  const handlePredict = async (payload: PredictRequest) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setSubmittedInput(payload);

    try {
      const data = await predictPitch(payload);
      setResult(data);
      setRefreshSignal((s) => s + 1);
      setHistory((prev) =>
        [
          {
            id: data.prediction_id,
            title: payload.title,
            niche: payload.niche,
            acceptanceStatus: data.acceptance_status,
            engagementTier: data.engagement_tier,
            input: payload,
            response: data,
          },
          ...prev,
        ].slice(0, 5)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to connect to prediction API"
      );
    } finally {
      setLoading(false);
    }
  };

  const nicheOptions = metadata?.niches?.length
    ? metadata.niches
    : [...NICHES];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                GuestPostIQ
              </h1>
              <p className="text-xs text-slate-600">
                Pre-Editorial SEO Quality, Acceptance &amp; Engagement Predictor
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("screener")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "screener"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              Pitch Screener
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("monitoring")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "monitoring"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Monitoring &amp; Drift
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "monitoring" ? (
          <MonitoringPanel metadata={metadata} refreshSignal={refreshSignal} />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Pitch Input Form */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Submit Guest-Post Pitch or Draft
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Screen incoming submissions before assigning manual editor
                    review time.
                  </p>
                </div>
                <PitchForm
                  formData={formData}
                  niches={nicheOptions}
                  loading={loading}
                  onChange={setFormData}
                  onSubmit={handlePredict}
                />
              </div>
            </div>

            {/* Right Column: Verdict, Diagnostics, Feedback & Session History */}
            <div className="space-y-6 lg:col-span-6">
              <PredictionResult
                result={result}
                error={error}
                loading={loading}
                submittedInput={submittedInput}
                onRetry={() => submittedInput && handlePredict(submittedInput)}
                onFeedbackSent={() => setRefreshSignal((s) => s + 1)}
              />

              {/* Session History (Lab 12 Home Assignment) */}
              {history.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-500" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Recent Session Screenings (click to restore)
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {history.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setFormData(item.input);
                          setResult(item.response);
                          setSubmittedInput(item.input);
                          setError(null);
                        }}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-xs transition hover:border-indigo-300 hover:bg-indigo-50/40"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-800">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.niche} · {item.engagementTier} Tier
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.acceptanceStatus === "ACCEPTED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {item.acceptanceStatus === "ACCEPTED"
                            ? "Accepted"
                            : "Revise"}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Responsible AI Disclaimer Footer */}
        <footer className="mt-10 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <p>
            <strong>Editorial Decision Support Notice:</strong> GuestPostIQ
            screens structural SEO, readability, and link-hygiene signals to
            save editorial triage time. Final publication decisions—especially
            for close calls (&lt;65% confidence)—remain with human editors. No
            author email addresses or personal PII are stored.
          </p>
        </footer>
      </main>
    </div>
  );
}
