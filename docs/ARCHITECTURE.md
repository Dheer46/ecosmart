# EcoSmart — Architecture Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 16)                │
│  ┌─────────┐ ┌────────┐ ┌────────┐ ┌───────┐ ┌──────┐ │
│  │ Landing │ │Dashboard│ │ Recs   │ │Compare│ │Admin │ │
│  └────┬────┘ └───┬────┘ └───┬────┘ └───┬───┘ └──┬───┘ │
│       └──────────┼──────────┼──────────┼────────┘      │
│                  │     API Client (lib/api.ts)          │
└──────────────────┼─────────────────────────────────────┘
                   │ REST API (JSON)
┌──────────────────┼─────────────────────────────────────┐
│                  │        Backend (FastAPI)             │
│  ┌───────────────┴────────────────────────────────┐    │
│  │              FastAPI Routes (main.py)           │    │
│  │  /recommend  /predict  /eco-score  /compare     │    │
│  │  /sentiment  /train    /upload     /analytics   │    │
│  └─────────────────────────────────────────────────┘    │
│                         │                               │
│  ┌──────────────────────┼──────────────────────────┐    │
│  │           Services Layer (catalog.py)           │    │
│  └──────────────────────┼──────────────────────────┘    │
│            ┌────────────┼────────────┐                  │
│     ┌──────┴──────┐ ┌──┴──────┐ ┌───┴──────┐          │
│     │ Recommender │ │Classifier│ │Fuzzy Scorer│          │
│     │ (TF-IDF +   │ │(RF/XGB) │ │(skfuzzy)  │          │
│     │  Cosine Sim) │ └─────────┘ └──────────┘          │
│     └─────────────┘                                     │
│                         │                               │
│  ┌──────────────────────┼──────────────────────────┐    │
│  │        Data Layer (loader.py + Kaggle)          │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

## Data Flow

1. **Startup**: Kaggle dataset is downloaded via `kagglehub`
2. **Preprocessing**: Auto-detect columns, extract features, compute eco scores
3. **Indexing**: TF-IDF vectorizer fits on product corpus
4. **Search**: User query → TF-IDF transform → cosine similarity → ranked results
5. **Recommendation**: Product embeddings → cosine similarity → hybrid scoring
6. **Classification**: Feature extraction → Random Forest → eco prediction
7. **Scoring**: Fuzzy inputs → membership functions → inference rules → eco score

## ML Pipeline

### Feature Extraction
- Keyword signal count (7 eco keyword groups)
- Rating normalized (0–1)
- Review count (log-scaled)
- Price normalized (0–1, capped at 500)
- Description length
- Binary material flags (organic, recycled, reusable, etc.)

### Scoring Formula (Hybrid Ranking)
```
score = 0.50 × relevance + 0.25 × quality_base + 0.25 × (eco_weight × eco_score / 100)
```

### Fuzzy Logic Membership Functions
- **Low**: trimf [0, 0, 40]
- **Medium**: trimf [20, 50, 80]
- **High**: trimf [60, 100, 100]
