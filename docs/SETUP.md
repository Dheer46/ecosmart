# EcoSmart — Setup Guide

## Prerequisites

- **Python 3.11+** — [Download](https://python.org)
- **Node.js 18+** — [Download](https://nodejs.org)
- **Kaggle API Key** — [Get one](https://www.kaggle.com/settings/account)

## Step 1: Configure Kaggle

Set your Kaggle API credentials:

### Windows (PowerShell)
```powershell
$env:KAGGLE_USERNAME = "your_username"
$env:KAGGLE_KEY = "your_api_key"
```

### Or create `~/.kaggle/kaggle.json`
```json
{"username": "your_username", "key": "your_api_key"}
```

## Step 2: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn app.main:app --reload --port 8000
```

The backend will:
1. Download the Kaggle dataset automatically
2. Preprocess products and extract eco features
3. Build TF-IDF index
4. Auto-train the classifier if enough data
5. Start serving API on http://localhost:8000

## Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:3000 in your browser.

## Step 4: Verify

1. Open http://localhost:8000/docs — FastAPI swagger docs
2. Open http://localhost:3000 — EcoSmart frontend
3. Navigate to Dashboard to see products
4. Try the ML tools on the Recommendations page

## Environment Variables

### Backend (.env)
| Variable | Default | Description |
|---|---|---|
| `CORS_ORIGINS` | `http://localhost:3000` | Allowed frontend origins |
| `KAGGLE_DATASET` | `sofikulislam/amazon-eco-friendly-products-dataset` | Kaggle dataset path |
| `MAX_PRODUCTS_IN_MEMORY` | `5000` | Max products to process |
| `ENABLE_SEMANTIC_EMBEDDINGS` | `false` | Enable sentence-transformer (slow first run) |

### Frontend (.env.local)
| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend API URL |

## Troubleshooting

- **Kaggle download fails**: Ensure `KAGGLE_USERNAME` and `KAGGLE_KEY` are set
- **Port 8000 in use**: Kill existing process or change port
- **Slow first start**: TF-IDF fitting takes ~10s on 5000 products
- **skfuzzy import error**: Falls back to weighted average automatically
