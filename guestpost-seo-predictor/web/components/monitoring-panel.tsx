"use client";

import { useEffect, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { fetchDrift, fetchStats } from "@/lib/api";
import type { DriftResponse, MetadataResponse, StatsResponse } from "@/lib/types";

interface MonitoringPanelProps {
  metadata: MetadataResponse | null;
  refreshSignal: number;
}

export default function MonitoringPanel({
  metadata,
  refreshSignal,
}: MonitoringPanelProps) {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [drift, setDrift] = useState<DriftResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadTelemetry = async () => {
    setLoading(true);
    try {
      const [s, d] = await Promise.all([fetchStats(), fetchDrift()]);
      setStats(s);
      setDrift(d);
    } catch {
      // ignore transient network errors in telemetry view
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTelemetry();
  }, [refreshSignal]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Production Monitoring, Drift &amp; Model Card
          </h2>
          <p className="text-xs text-slate-600">
            Live prediction telemetry (Lab 14) and Population Stability Index
            drift detection (Lab 16 Stage 8).
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadTelemetry()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Telemetry
        </button>
      </div>

      {/* Operational KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs text-slate-500">Total Screened</span>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {stats?.total_predictions ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs text-slate-500">Acceptance Rate</span>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {stats?.acceptance_rate !== null && stats?.acceptance_rate !== undefined
              ? `${Math.round(stats.acceptance_rate * 100)}%`
              : "—"}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs text-slate-500">Mean / P95 Latency</span>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {stats?.mean_latency_ms !== null && stats?.mean_latency_ms !== undefined
              ? `${stats.mean_latency_ms} ms`
              : "—"}
          </div>
          {stats?.p95_latency_ms !== null && stats?.p95_latency_ms !== undefined && (
            <span className="text-[11px] text-slate-500">
              P95: {stats.p95_latency_ms} ms
            </span>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs text-slate-500">Editor Helpful Rate</span>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {stats?.helpful_rate !== null && stats?.helpful_rate !== undefined
              ? `${Math.round(stats.helpful_rate * 100)}%`
              : "—"}
          </div>
          <span className="text-[11px] text-slate-500">
            {stats?.feedback_count ?? 0} ratings logged
          </span>
        </div>
      </div>

      {/* PSI Drift Report */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Population Stability Index (PSI) — Data Drift Monitor
            </h3>
          </div>
          {drift?.retrain_recommended ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              Retrain Recommended (PSI &gt; 0.25)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Distribution Stable ({drift?.sample_size ?? 0} live samples)
            </span>
          )}
        </div>

        <p className="mb-4 text-xs text-slate-600">
          Compares live prediction inputs against the training baseline: PSI
          &lt; 0.10 stable, 0.10–0.25 moderate shift, &gt; 0.25 significant
          drift. Run at least 1–5 predictions in the Screener tab to populate
          live drift metrics.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {drift &&
            Object.entries(drift.psi).map(([feature, score]) => {
              const st = drift.status_by_feature[feature];
              const pct = Math.min(100, Math.round((score / 0.4) * 100));
              return (
                <div
                  key={feature}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-slate-800">
                      {feature}
                    </span>
                    <span className="font-semibold text-slate-700">
                      PSI: {score.toFixed(4)} ({st})
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-200">
                    <div
                      className={`h-2 rounded-full ${
                        score > 0.25
                          ? "bg-rose-500"
                          : score >= 0.1
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Model Card Summary */}
      {metadata && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Model Card &amp; Governance ({metadata.model_version})
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-4 text-xs text-slate-600 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="font-semibold text-slate-800">
                Acceptance Held-Out Metrics
              </div>
              <p className="mt-1">
                Macro F1:{" "}
                <strong>
                  {metadata.acceptance_metrics?.test_f1_macro ?? "—"}
                </strong>
              </p>
              <p>
                ROC-AUC:{" "}
                <strong>
                  {metadata.acceptance_metrics?.test_roc_auc ?? "—"}
                </strong>
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="font-semibold text-slate-800">
                Engagement Tier Held-Out
              </div>
              <p className="mt-1">
                Macro F1:{" "}
                <strong>
                  {metadata.engagement_metrics?.test_f1_macro ?? "—"}
                </strong>
              </p>
              <p>Classes: Low, Medium, High</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="font-semibold text-slate-800">
                Responsible AI Guardrails
              </div>
              <p className="mt-1">
                No author PII stored; close-call predictions (&lt;65% conf)
                flagged for human editorial triage.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
