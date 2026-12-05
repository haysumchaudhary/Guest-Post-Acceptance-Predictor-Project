export type NicheOption =
  | "Technology & AI"
  | "Digital Marketing & SEO"
  | "SaaS & Business"
  | "Finance & FinTech"
  | "Health & Lifestyle";

export interface PredictRequest {
  title: string;
  body_text: string;
  niche: string;
  target_keyword: string;
  internal_links: number;
  external_authority_links: number;
  promotional_backlinks: number;
  has_author_bio: boolean;
  meta_description_present: boolean;
}

export interface SeoDiagnosticItem {
  metric: string;
  value: string;
  status: "pass" | "warning" | "fail";
  recommendation: string;
}

export interface PredictResponse {
  prediction_id: number;
  predicted_acceptance_label: number;
  acceptance_status: "ACCEPTED" | "REVISION_NEEDED";
  acceptance_probability: number;
  confidence: number;
  confidence_label: string;
  is_close_call: boolean;
  engagement_tier_label: number;
  engagement_tier: "Low" | "Medium" | "High";
  engagement_probabilities: Record<string, number>;
  extracted_features: Record<string, number | string>;
  seo_diagnostics: SeoDiagnosticItem[];
  model_version: string;
  latency_ms: number;
}

export interface FeedbackRequest {
  prediction_id: number;
  is_helpful: boolean;
  correct_acceptance_label?: number | null;
  correct_tier_label?: number | null;
  comment?: string | null;
}

export interface StatsResponse {
  total_predictions: number;
  acceptance_rate: number | null;
  mean_latency_ms: number | null;
  p95_latency_ms: number | null;
  feedback_count: number;
  helpful_rate: number | null;
  tier_distribution: Record<string, number>;
}

export interface DriftResponse {
  sample_size: number;
  psi: Record<string, number>;
  status_by_feature: Record<string, string>;
  drifted_features: string[];
  retrain_recommended: boolean;
}

export interface MetadataResponse {
  model_version: string;
  niches: string[];
  tier_labels: string[];
  acceptance_metrics: {
    test_accuracy?: number;
    test_f1_macro?: number;
    test_roc_auc?: number;
  };
  engagement_metrics: {
    test_accuracy?: number;
    test_f1_macro?: number;
    test_roc_auc?: number;
  };
  subgroup_fairness_audit: Array<{
    niche: string;
    support: number;
    accuracy: number;
    f1_macro: number;
    roc_auc: number | null;
  }>;
}

export interface ScrapePreviewResponse {
  url: string;
  title: string;
  body_text: string;
  h2_count: number;
  h3_count: number;
  internal_links: number;
  external_authority_links: number;
  meta_description_present: boolean;
  has_author_bio: boolean;
}
