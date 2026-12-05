"""Pydantic request and response contracts for GuestPostIQ API."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    title: str = Field(..., min_length=5, max_length=250)
    body_text: str = Field(..., min_length=50, max_length=40000)
    niche: str = Field(..., description="Content niche category")
    target_keyword: str = Field(default="", max_length=100)
    internal_links: int = Field(default=2, ge=0, le=50)
    external_authority_links: int = Field(default=3, ge=0, le=50)
    promotional_backlinks: int = Field(default=1, ge=0, le=30)
    has_author_bio: bool = Field(default=True)
    meta_description_present: bool = Field(default=True)


class SeoDiagnosticItem(BaseModel):
    metric: str
    value: str
    status: Literal["pass", "warning", "fail"]
    recommendation: str


class PredictResponse(BaseModel):
    prediction_id: int
    predicted_acceptance_label: int
    acceptance_status: Literal["ACCEPTED", "REVISION_NEEDED"]
    acceptance_probability: float
    confidence: float
    confidence_label: str
    is_close_call: bool
    engagement_tier_label: int
    engagement_tier: Literal["Low", "Medium", "High"]
    engagement_probabilities: dict[str, float]
    extracted_features: dict[str, float | int | str]
    seo_diagnostics: list[SeoDiagnosticItem]
    model_version: str
    latency_ms: int


class FeedbackRequest(BaseModel):
    prediction_id: int
    is_helpful: bool
    correct_acceptance_label: int | None = Field(default=None, ge=0, le=1)
    correct_tier_label: int | None = Field(default=None, ge=0, le=2)
    comment: str | None = Field(default=None, max_length=500)


class ScrapePreviewRequest(BaseModel):
    url: str = Field(..., min_length=10, max_length=500)


class ScrapePreviewResponse(BaseModel):
    url: str
    title: str
    body_text: str
    h2_count: int
    h3_count: int
    internal_links: int
    external_authority_links: int
    meta_description_present: bool
    has_author_bio: bool
