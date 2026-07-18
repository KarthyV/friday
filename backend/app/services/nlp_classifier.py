"""Shared zero-shot classifier pipeline, used by both intent detection and guardrails."""

from transformers import pipeline

classifier = pipeline('zero-shot-classification', model='facebook/bart-large-mnli')
