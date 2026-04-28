# 🌿 EcoSmart — AI-Powered Eco-Friendly Product Recommender

> A world-class full-stack web application that recommends sustainable alternatives to everyday products using real AI/ML models.

![Python](https://img.shields.io/badge/Python-3.11+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.6-orange)

---

## 🚀 Features

### AI/ML Layer (Real, Not Fake)
- **Content-Based Recommendation Engine** — TF-IDF + Cosine Similarity + optional Sentence-Transformer embeddings
- **Fuzzy Logic Sustainability Scoring** — scikit-fuzzy inference from 5 eco dimensions → score (0–100)
- **Classification Model** — Random Forest / XGBoost predicting eco-friendliness
- **NLP Sentiment Analysis** — TextBlob-powered review analysis influencing confidence

### User Features
- 🏠 Premium landing page with animated Earth
- 🔍 Smart search with AI ranking
- 📊 Dashboard with analytics charts
- 🤖 ML recommendation feed
- 🔄 Product comparison (2–4 products)
- 📈 Eco score meter with grade
- 🌍 Carbon savings counter
- ❤️ Wishlist
- 🌙 Dark/light mode

### Admin Features
- 📤 Upload CSV dataset
- 🔄 Re-sync from Kaggle
- 🧠 Retrain ML model
- 📊 Analytics dashboard
- 🔧 System health monitoring

---

## 📁 Project Structure

```
/frontend          → Next.js 16 (App Router, TypeScript, Tailwind v4, Framer Motion)
/backend           → FastAPI (Python 3.11+)
/ml_models         → Trained model artifacts (.joblib)
/datasets          → Seed dataset location
/docs              → Architecture & setup documentation
```

---

## 🛠️ Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Kaggle API credentials (set `KAGGLE_USERNAME` and `KAGGLE_KEY` env vars)

### Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate       # Windows
# source .venv/bin/activate  # macOS/Linux

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:3000` and the backend on `http://localhost:8000`.

---

## 🔌 API Endpoints

| Route | Method | Description |
|---|---|---|
| `/api/products` | GET | Search & filter products |
| `/api/product/{id}` | GET | Get product details |
| `/api/recommend/{id}` | GET | Similar product recommendations |
| `/api/search` | GET | AI-ranked search |
| `/api/trending` | GET | Trending eco products |
| `/api/budget` | GET | Budget-filtered recommendations |
| `/api/predict` | POST | ML eco-friendly prediction |
| `/api/eco-score` | POST | Fuzzy logic sustainability scoring |
| `/api/compare` | POST | Compare multiple products |
| `/api/sentiment` | POST | NLP review sentiment analysis |
| `/api/train-model` | POST | Retrain classifier |
| `/api/upload-dataset` | POST | Upload new CSV dataset |
| `/api/analytics` | GET | Dashboard analytics |
| `/api/admin/status` | GET | System status |
| `/api/admin/resync` | POST | Re-sync Kaggle dataset |

---

## 🧠 ML Architecture

### 1. Recommendation Engine
- TF-IDF vectorization (12K features, bigrams)
- Cosine similarity for content matching
- Optional semantic embeddings (all-MiniLM-L6-v2)
- Weighted hybrid scoring: relevance (50%) + quality (25%) + eco (25%)

### 2. Fuzzy Logic Eco Scoring
- Inputs: Carbon footprint, recyclability, durability, reusability, price efficiency
- Triangular membership functions (low/medium/high)
- 12 fuzzy inference rules
- Output: Eco Score (0–100) with letter grade

### 3. Classification Model
- Random Forest (150 trees) or XGBoost
- 11 features extracted from product metadata
- Train/test split with stratification
- Model persistence with joblib

### 4. NLP Sentiment Analysis
- TextBlob polarity and subjectivity
- Positive/neutral/negative labeling
- Influences recommendation confidence

---

## 📊 Dataset

Uses Kaggle dataset: `sofikulislam/amazon-eco-friendly-products-dataset`

Auto-downloads on startup via `kagglehub`. The preprocessing pipeline:
1. Auto-detects CSV/XLSX columns
2. Extracts sustainability keyword signals
3. Computes heuristic eco scores
4. Normalizes ratings, prices, and review counts
5. Generates search text for TF-IDF

---

## 🎨 UI/UX Design

- **Aesthetic**: Apple × Tesla × Stripe inspiration
- **Typography**: Inter + Plus Jakarta Sans
- **Design System**: Glassmorphism, smooth animations, gradient text
- **Color Palette**: Emerald green + warm neutrals + gold accent
- **Dark Mode**: Full support with smooth toggle
- **Responsive**: Mobile-first, works on all devices

---

## 📄 License

MIT — Built for hackathon excellence.
