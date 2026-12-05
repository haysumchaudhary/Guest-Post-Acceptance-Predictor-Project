"use client";

import type React from "react";
import { useState } from "react";
import { Globe, Loader2, Sparkles } from "lucide-react";
import { scrapePreviewUrl } from "@/lib/api";
import type { PredictRequest } from "@/lib/types";

interface PitchFormProps {
  formData: PredictRequest;
  niches: string[];
  loading: boolean;
  onChange: (next: PredictRequest) => void;
  onSubmit: (data: PredictRequest) => void;
}

const SAMPLE_PRESETS: Array<{ label: string; badge: string; data: PredictRequest }> = [
  {
    label: "High-Quality Guide",
    badge: "Accept",
    data: {
      title: "7 Proven Vector Database Frameworks for RAG Latency Optimization: Stanford Benchmark",
      body_text:
        "## Understanding Vector Indexing Trade-offs\n\n" +
        "In our 2025 analysis of vector database deployments, teams implementing RAG latency optimization reduced operational friction by 34%. According to the Stanford AI Index 2025, practitioners who align workflows with measurable KPIs outperform ad-hoc campaigns consistently across quarterly benchmarks.\n\n" +
        "## Auditing Baseline Retrieval Latency\n\n" +
        "### Step 1: Measuring Recall vs. Memory Footprint\n\n" +
        "When evaluating vector database clusters, start by auditing baseline metrics before rolling out HNSW quantization. Field data from production workloads demonstrates that incremental validation prevents costly regressions while improving long-term retention and organic discoverability.\n\n" +
        "## Practical Architecture for Production Teams\n\n" +
        "A practical architecture for vector search balances clarity, verifiable evidence, and disciplined execution. By documenting trade-offs in RAG latency optimization, editors and practitioners gain repeatable playbooks backed by transparent methodology rather than surface-level hype.\n\n" +
        "## Root-Cause Diagnostics and Monitoring\n\n" +
        "Common pitfalls in vector indexing stem from skipping root-cause diagnostics during index compaction. Teams should establish clear acceptance criteria, track weekly variance, and review real user feedback loops to sustain compounding outcomes across high-volume queries.\n\n" +
        "## Implementation Checklist for Engineering Leaders\n\n" +
        "Before shipping updates to production search pipelines, verify index shard balance, measure P95 tail latency under realistic concurrency, and benchmark filtered recall across representative customer segments.",
      niche: "Technology & AI",
      target_keyword: "vector database",
      internal_links: 3,
      external_authority_links: 5,
      promotional_backlinks: 1,
      has_author_bio: true,
      meta_description_present: true,
    },
  },
  {
    label: "Borderline Pitch",
    badge: "Close Call",
    data: {
      title: "Practical Tips for Improving Technical SEO Audit Workflows",
      body_text:
        "## Why Technical SEO Matters for Teams\n\n" +
        "Many organizations focus on technical SEO audit because Core Web Vitals crawl budget influences day-to-day performance. Understanding the core concepts helps teams organize workflows and avoid basic mistakes when planning upcoming initiatives.\n\n" +
        "## Building a Basic Audit Routine\n\n" +
        "To improve technical SEO audit results, begin with a clear outline covering crawl budget and key operational steps. While results vary across industries, consistent execution usually delivers steady improvements over several months. Practitioners working on site health often compare tools and standard practices around page speed. Reviewing documented examples makes it easier to choose a sensible approach for small teams looking to stabilize organic traffic.",
      niche: "Digital Marketing & SEO",
      target_keyword: "technical SEO audit",
      internal_links: 1,
      external_authority_links: 1,
      promotional_backlinks: 2,
      has_author_bio: true,
      meta_description_present: false,
    },
  },
  {
    label: "Spammy Link-Heavy Draft",
    badge: "Reject",
    data: {
      title: "Best Embedded Payments Hack Guaranteed to Skyrocket Results!",
      body_text:
        "Are you looking for the best ever embedded payments solution? Our revolutionary embedded payments platform is a total game-changer that will skyrocket your settlement speed overnight! Click here and visit our site for a guaranteed #1 result and cheap paid placement today.\n\n" +
        "Embedded payments is super important for embedded payments success in 2026 because embedded payments helps everyone grow fast. Order today with our exclusive offer for instant viral growth and dofollow link value. This must-read hack is unbelievable and effortless!",
      niche: "Finance & FinTech",
      target_keyword: "embedded payments",
      internal_links: 0,
      external_authority_links: 0,
      promotional_backlinks: 5,
      has_author_bio: false,
      meta_description_present: false,
    },
  },
];

export default function PitchForm({
  formData,
  niches,
  loading,
  onChange,
  onSubmit,
}: PitchFormProps) {
  const [importUrl, setImportUrl] = useState("");
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleFieldChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFieldError(null);
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      onChange({ ...formData, [name]: checked });
    } else if (type === "number") {
      onChange({ ...formData, [name]: Math.max(0, Number(value) || 0) });
    } else {
      onChange({ ...formData, [name]: value });
    }
  };

  const handleImportUrl = async () => {
    if (!importUrl.trim()) return;
    setScraping(true);
    setScrapeError(null);
    try {
      const scraped = await scrapePreviewUrl(importUrl.trim());
      onChange({
        ...formData,
        title: scraped.title,
        body_text: scraped.body_text,
        internal_links: scraped.internal_links,
        external_authority_links: scraped.external_authority_links,
        has_author_bio: scraped.has_author_bio,
        meta_description_present: scraped.meta_description_present,
      });
    } catch (err) {
      setScrapeError(
        err instanceof Error ? err.message : "Could not import article URL"
      );
    } finally {
      setScraping(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title.trim().length < 5) {
      setFieldError("Headline must be at least 5 characters.");
      return;
    }
    const wc = formData.body_text.trim().split(/\s+/).filter(Boolean).length;
    if (formData.body_text.trim().length < 50 || wc < 15) {
      setFieldError(
        "Article draft must contain at least 50 characters and 15 words."
      );
      return;
    }
    setFieldError(null);
    onSubmit(formData);
  };

  const liveWordCount = formData.body_text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Quick Presets */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          Load Sample Pitch Preset
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={loading}
              onClick={() => {
                setFieldError(null);
                onChange(preset.data);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50/50 disabled:opacity-50"
            >
              <span>{preset.label}</span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                {preset.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Live URL Scraper (Lab 2 feature) */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <label
          htmlFor="scrape-url"
          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
        >
          <Globe className="h-3.5 w-3.5 text-indigo-600" />
          Optional: Import Draft from Live Blog URL
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="scrape-url"
            type="url"
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            disabled={loading || scraping}
            placeholder="https://example.com/blog/guest-post-draft"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
          />
          <button
            type="button"
            disabled={loading || scraping || !importUrl.trim()}
            onClick={handleImportUrl}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 disabled:opacity-50"
          >
            {scraping ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                Scraping...
              </>
            ) : (
              "Fetch & Extract"
            )}
          </button>
        </div>
        {scrapeError && (
          <p className="mt-1.5 text-xs text-rose-600" role="alert">
            {scrapeError}
          </p>
        )}
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="title"
              className="text-sm font-medium text-slate-800"
            >
              Article Headline / Pitch Title
            </label>
            <span className="text-xs text-slate-500">
              {formData.title.length} chars (target 45-68)
            </span>
          </div>
          <input
            id="title"
            name="title"
            type="text"
            required
            value={formData.title}
            onChange={handleFieldChange}
            disabled={loading}
            placeholder="e.g., 7 Proven Vector Database Frameworks for RAG Latency Optimization"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="niche"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Publisher Niche
            </label>
            <select
              id="niche"
              name="niche"
              value={formData.niche}
              onChange={handleFieldChange}
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
            >
              {niches.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="target_keyword"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Target SEO Keyword (optional)
            </label>
            <input
              id="target_keyword"
              name="target_keyword"
              type="text"
              value={formData.target_keyword}
              onChange={handleFieldChange}
              disabled={loading}
              placeholder="e.g., vector database"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="body_text"
              className="text-sm font-medium text-slate-800"
            >
              Draft Body (Markdown ## headings or HTML supported)
            </label>
            <span className="text-xs text-slate-500">
              {liveWordCount} words
            </span>
          </div>
          <textarea
            id="body_text"
            name="body_text"
            rows={8}
            required
            value={formData.body_text}
            onChange={handleFieldChange}
            disabled={loading}
            placeholder="Paste the pitched guest-post draft here (include ## H2 headings if present)..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="promotional_backlinks"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Promotional Backlinks
            </label>
            <input
              id="promotional_backlinks"
              name="promotional_backlinks"
              type="number"
              min={0}
              max={30}
              value={formData.promotional_backlinks}
              onChange={handleFieldChange}
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="external_authority_links"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Authority Citations
            </label>
            <input
              id="external_authority_links"
              name="external_authority_links"
              type="number"
              min={0}
              max={50}
              value={formData.external_authority_links}
              onChange={handleFieldChange}
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="internal_links"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Internal Site Links
            </label>
            <input
              id="internal_links"
              name="internal_links"
              type="number"
              min={0}
              max={50}
              value={formData.internal_links}
              onChange={handleFieldChange}
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label
            htmlFor="has_author_bio"
            className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700"
          >
            <input
              id="has_author_bio"
              name="has_author_bio"
              type="checkbox"
              checked={formData.has_author_bio}
              onChange={handleFieldChange}
              disabled={loading}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Includes Author Bio & Credentials
          </label>

          <label
            htmlFor="meta_description_present"
            className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700"
          >
            <input
              id="meta_description_present"
              name="meta_description_present"
              type="checkbox"
              checked={formData.meta_description_present}
              onChange={handleFieldChange}
              disabled={loading}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Meta Description Provided
          </label>
        </div>

        {fieldError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            {fieldError}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Scoring Draft &amp; SEO Signals...
            </>
          ) : (
            "Evaluate Guest-Post Pitch"
          )}
        </button>
      </form>
    </div>
  );
}
