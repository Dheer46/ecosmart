"""
NLP Sentiment Analysis Module
──────────────────────────────
Uses TextBlob for polarity and subjectivity analysis on product reviews/descriptions.
Sentiment scores influence recommendation confidence.
"""
from __future__ import annotations

try:
    from textblob import TextBlob
    TEXTBLOB_AVAILABLE = True
except ImportError:
    TEXTBLOB_AVAILABLE = False


def analyze_sentiment(text: str) -> dict[str, float | str]:
    """
    Analyze sentiment of text using TextBlob.

    Returns:
        polarity: -1.0 (negative) to 1.0 (positive)
        subjectivity: 0.0 (objective) to 1.0 (subjective)
        label: "positive", "neutral", or "negative"
    """
    if not text.strip():
        return {"polarity": 0.0, "subjectivity": 0.0, "label": "neutral"}

    if not TEXTBLOB_AVAILABLE:
        # Simple keyword-based fallback
        positive = ["good", "great", "excellent", "amazing", "love", "best", "quality",
                     "eco", "sustainable", "organic", "natural", "safe", "durable"]
        negative = ["bad", "poor", "waste", "toxic", "cheap", "broke", "terrible",
                     "awful", "disappointing", "harmful", "plastic"]
        lower = text.lower()
        pos_count = sum(1 for w in positive if w in lower)
        neg_count = sum(1 for w in negative if w in lower)
        total = pos_count + neg_count
        if total == 0:
            return {"polarity": 0.0, "subjectivity": 0.3, "label": "neutral"}
        polarity = (pos_count - neg_count) / total
        return {
            "polarity": round(polarity, 4),
            "subjectivity": 0.5,
            "label": "positive" if polarity > 0.1 else ("negative" if polarity < -0.1 else "neutral"),
        }

    blob = TextBlob(text)
    polarity = blob.sentiment.polarity
    subjectivity = blob.sentiment.subjectivity

    if polarity > 0.1:
        label = "positive"
    elif polarity < -0.1:
        label = "negative"
    else:
        label = "neutral"

    return {
        "polarity": round(float(polarity), 4),
        "subjectivity": round(float(subjectivity), 4),
        "label": label,
    }


def batch_sentiment(texts: list[str]) -> list[dict]:
    """Analyze sentiment for a batch of texts."""
    return [analyze_sentiment(t) for t in texts]
