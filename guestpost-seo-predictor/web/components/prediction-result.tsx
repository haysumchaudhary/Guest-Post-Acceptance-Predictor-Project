"use client";

import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileSearch,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { sendFeedback } from "@/lib/api";
import type { PredictRequest, PredictResponse } from "@/lib/types";

interface PredictionResultProps {
  result: PredictResponse | null;
  error: string | null;
  loading: boolean;
  submittedInput: PredictRequest | null;
  onRetry: () => void;
  onFeedbackSent?: () => void;
}

export default function PredictionResult({
  result,
  error,
  loading,
  submittedInput,
  onRetry,
  onFeedbackSent,
}: PredictionResultProps) {
  const [copied, setCopied] = useState(false);
  const [fbState, setFbState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [showCorrection, setShowCorrection] = useState(false);
  const [correctAccept, setCorrectAccept] = useState<string>("");
  const [comment, setComment] = useState("");
  const [lastResultId, setLastResultId] = useState<number | null>(null);

  if (result && result.prediction_id !== lastResultId) {
    setLastResultId(result.prediction_id);
    setFbState("idle");
    setShowCorrection(false);
    setCorrectAccept("");
    setComment("");
  }

  // 2. LOADING STATE — Skeleton matching answer layout so UI never jumps
  if (loading) {
    return (
      <div
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        aria-busy="true"
      >
        <div className="h-7 w-2/5 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
        </div>
        <div className="space-y-2 pt-2">
          <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
          <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
          <div className="h-10 w-5/6 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>
    );
  }

  // 5. ERROR STATE — Actionable message + retry while preserving form inputs
  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900 shadow-sm"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Prediction Failed</h3>
            <p className="text-sm text-rose-800">
              {error}. Your draft inputs have been preserved.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
            >
              Retry Prediction
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 1. EMPTY STATE — Never show a blank panel; state clearly what the product does
  if (!result) {
    return (
      <div className="flex h-full flex-col justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <FileSearch className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          Ready to Screen a Guest-Post Pitch
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Paste a draft, import a live article URL, or click a sample preset on
          the left. GuestPostIQ predicts publisher acceptance probability,
          estimates organic engagement tier, and audits seven SEO signals before
          editorial review.
        </p>
        <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-2 text-left text-xs text-slate-600">
          <div className="rounded-lg bg-slate-50 p-2.5">
            <span className="font-semibold text-slate-800">1. Verdict</span>
            <p className="mt-0.5">Accept vs. Revision Needed + confidence</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-2.5">
            <span className="font-semibold text-slate-800">2. Traffic Tier</span>
            <p className="mt-0.5">Low / Medium / High organic reach</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-2.5">
            <span className="font-semibold text-slate-800">3. SEO Audit</span>
            <p className="mt-0.5">Backlinks, H2s, readability &amp; spam</p>
          </div>
        </div>
      </div>
    );
  }

  // 3. SUCCESS & 4. LOW-CONFIDENCE STATES
  const isAccepted = result.acceptance_status === "ACCEPTED";
  const confPct = Math.round(result.confidence * 100);
  const acceptPct = Math.round(result.acceptance_probability * 100);

  const handleCopySummary = async () => {
    const summary = [
      `Title: ${submittedInput?.title ?? "Draft"}`,
      `Niche: ${submittedInput?.niche ?? "-"}`,
      `Verdict: ${result.acceptance_status} (${acceptPct}% accept prob, ${confPct}% confidence)`,
      `Estimated Traffic Tier: ${result.engagement_tier}`,
      `Word Count: ${result.extracted_features.word_count ?? "-"} | Backlinks: ${result.extracted_features.promotional_backlinks ?? "-"}`,
    ].join(" | ");
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = async (helpful: boolean) => {
    if (!helpful && !showCorrection) {
      setShowCorrection(true);
      return;
    }
    setFbState("sending");
    try {
      await sendFeedback({
        prediction_id: result.prediction_id,
        is_helpful: helpful,
        correct_acceptance_label:
          correctAccept === "" ? null : Number(correctAccept),
        comment: comment.trim() || null,
      });
      setFbState("sent");
      setShowCorrection(false);
      onFeedbackSent?.();
    } catch {
      setFbState("error");
    }
  };

  const tierColors: Record<string, string> = {
    High: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Medium: "bg-amber-100 text-amber-800 border-amber-200",
    Low: "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <section aria-live="polite" className="space-y-5">
      {/* Main Verdict Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Editorial Screening Verdict
            </span>
            <div className="mt-1 flex items-center gap-2.5">
              {isAccepted ? (
                <CheckCircle2 className="h-7 w-7 text-emerald-600" />
              ) : (
                <XCircle className="h-7 w-7 text-rose-600" />
              )}
              <h2 className="text-2xl font-bold text-slate-900">
                {isAccepted ? "Likely Accepted" : "Revision Needed / Reject"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                tierColors[result.engagement_tier] ?? tierColors.Medium
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              {result.engagement_tier} Traffic Tier
            </span>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
            >
              {copied ? (
                <>
                  <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Confidence Bar with Verbal Anchor (Lab 11) */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span>
              Acceptance Probability: <strong>{acceptPct}%</strong>
            </span>
            <span>
              Model Confidence: <strong>{confPct}%</strong>
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                result.is_close_call
                  ? "bg-amber-500"
                  : isAccepted
                  ? "bg-emerald-600"
                  : "bg-rose-500"
              }`}
              style={{ width: `${confPct}%` }}
            />
          </div>
          <p className="text-xs text-slate-600">{result.confidence_label}</p>
        </div>

        {/* 4. LOW-CONFIDENCE WARNING STATE */}
        {result.is_close_call && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <strong>Close Call Warning:</strong> The model is near its
              decision boundary ({confPct}% confidence). Do not auto-reject or
              auto-approve — route this draft for quick human editorial triage.
            </div>
          </div>
        )}

        {/* Engagement Tier Probability Distribution */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Traffic / Engagement Tier Probabilities
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(["Low", "Medium", "High"] as const).map((tier) => {
              const p = Math.round(
                (result.engagement_probabilities[tier] ?? 0) * 100
              );
              const active = result.engagement_tier === tier;
              return (
                <div
                  key={tier}
                  className={`rounded-xl border p-2.5 ${
                    active
                      ? "border-indigo-300 bg-indigo-50/70"
                      : "border-slate-200 bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{tier}</span>
                    <span className="font-mono text-slate-600">{p}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200">
                    <div
                      className={`h-1.5 rounded-full ${
                        active ? "bg-indigo-600" : "bg-slate-400"
                      }`}
                      style={{ width: `${p}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7-Point SEO & Editorial Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            SEO &amp; Editorial Screening Diagnostics
          </h3>
          <span className="text-xs text-slate-500">
            {result.model_version} · {result.latency_ms} ms
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {result.seo_diagnostics.map((item) => (
            <div
              key={item.metric}
              className="flex items-start justify-between gap-3 py-2.5 text-xs"
            >
              <div className="flex items-start gap-2.5">
                {item.status === "pass" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : item.status === "warning" ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                )}
                <div>
                  <div className="font-semibold text-slate-800">
                    {item.metric}
                  </div>
                  <div className="text-slate-600">{item.recommendation}</div>
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Human-in-the-Loop Feedback Control (Lab 14) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Was this editorial screening helpful?
            </h3>
            <p className="text-xs text-slate-500">
              Logged to the feedback loop for drift &amp; retraining evaluation.
            </p>
          </div>
          {fbState === "sent" ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Feedback recorded
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={fbState === "sending"}
                onClick={() => handleFeedback(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 disabled:opacity-50"
              >
                <ThumbsUp className="h-3.5 w-3.5 text-emerald-600" />
                Helpful
              </button>
              <button
                type="button"
                disabled={fbState === "sending"}
                onClick={() => handleFeedback(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50"
              >
                <ThumbsDown className="h-3.5 w-3.5 text-rose-600" />
                Needs Correction
              </button>
            </div>
          )}
        </div>

        {showCorrection && fbState !== "sent" && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="correct_accept"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  True Editorial Outcome
                </label>
                <select
                  id="correct_accept"
                  value={correctAccept}
                  onChange={(e) => setCorrectAccept(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  <option value="">Select actual decision...</option>
                  <option value="1">Accepted</option>
                  <option value="0">Revision Needed / Rejected</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="fb_comment"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Optional Editor Note
                </label>
                <input
                  id="fb_comment"
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="e.g., Strong original data despite 3 links"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleFeedback(false)}
              disabled={fbState === "sending"}
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Submit Correction
            </button>
          </div>
        )}
        {fbState === "error" && (
          <p className="mt-2 text-xs text-rose-600">
            Could not record feedback right now.
          </p>
        )}
      </div>
    </section>
  );
}
