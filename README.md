# ChurnShield AI

**Customer Churn Prediction & SHAP Explainability Platform**

ChurnShield AI predicts telecom customer churn risk and explains *why* every score moves using SHAP feature attributions — helping retention teams identify high-risk accounts and act on the top drivers before customers leave.

- **Live Demo:** https://churnshield-ai.binitnayak00.workers.dev
- **Repository:** https://github.com/binitnayak/ChurnShield-AI

---

## Key Features

- **Landing → Auth → Protected Dashboard Flow**
  - Dark-themed marketing landing page (`frontend/public/landing.html`) with interactive sample profiles, risk band overview, and step-by-step model walkthrough.
  - Protected routes powered by **Supabase Auth** (`Sign In`, `Sign Up`, `Password Reset`, and session management).
- **Single-Customer Churn Prediction**
  - Evaluates **19 customer, service, and billing features** and returns a churn probability, binary prediction (`Churn` / `No Churn`), risk band (**Low < 30%**, **Medium 30%–59.9%**, **High ≥ 60%**), and the **top 5 SHAP drivers** (`Increases Churn` / `Decreases Churn`).
  - Includes quick-fill presets (*High Risk*, *Low Risk*, *Long-Term Loyal*).
- **Batch CSV Scoring**
  - Upload a `.csv` file with the 19 required columns (plus optional `customerID`), score every row, sort highest-risk customers first, view risk-band distribution, filter/search results, download a sample CSV template, and export scored predictions as CSV.
- **Dual Deployment Architecture**
  - **Local Development:** React + Vite frontend paired with a Python **FastAPI** service (`app.py`) using `scikit-learn` and `shap`.
  - **Edge Production (Cloudflare Workers):** Single **Cloudflare Worker** (`worker/index.js`) serving the React static assets (`frontend/dist`) and `/api/predict` & `/api/predict-batch` endpoints at the edge with exact `StandardScaler`, `LogisticRegression`, and `LinearExplainer` SHAP weights (`worker/model-params.js`).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Manrope UI, custom dark CSS design system |
| **Authentication** | Supabase Auth (`@supabase/supabase-js`) |
| **ML & Explainability** | Python, scikit-learn (Logistic Regression + `StandardScaler`), SHAP (`LinearExplainer`), pandas, NumPy |
| **Local API** | FastAPI, Uvicorn |
| **Edge Deployment** | Cloudflare Workers & Workers Static Assets, Wrangler |

---

## Project Structure

```text
ChurnShield_AI/
├── app.py                        # FastAPI backend (/predict, /predict-batch)
├── wrangler.jsonc                # Cloudflare Workers & Static Assets config
├── Untitled.ipynb                # Model training & evaluation notebook
├── artifacts/                    # Serialized .pkl model artifacts (git-ignored)
├── data/                         # Telco Customer Churn dataset (git-ignored)
├── worker/
│   ├── index.js                  # Cloudflare Worker API + static asset routing
│   └── model-params.js           # Exported Logistic Regression & scaler weights
└── frontend/
    ├── index.html                # Root redirect & font setup
    ├── public/
    │   └── landing.html          # Standalone dark landing page
    └── src/
        ├── main.jsx              # App entrypoint
        ├── AuthRouter.jsx        # Supabase session guard & client routing
        ├── supabaseClient.js     # Supabase client configuration
        ├── LoginPage.jsx / .css  # Sign In / Sign Up / Password Reset UI
        └── App.jsx / .css        # Protected Churn Prediction Dashboard
```

---

## Getting Started (Local Development)

### 1. Clone the repository

```bash
git clone https://github.com/binitnayak/ChurnShield-AI.git
cd ChurnShield-AI
```

### 2. Start the FastAPI backend

Ensure Python dependencies (`fastapi`, `uvicorn`, `pandas`, `numpy`, `scikit-learn`, `joblib`, `shap`, `python-multipart`) and model `.pkl` files in `artifacts/` are available, then run:

```bash
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

### 3. Configure and start the React frontend

Create `frontend/.env.local` with your Supabase project credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Install dependencies and start Vite:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/` (which routes to `/landing.html` → `/login` → `/dashboard`).

---

## Deploying to Cloudflare Workers

Build the production frontend bundle and deploy with Wrangler:

```bash
npm --prefix frontend run build
npx wrangler login
npx wrangler deploy
```

> **Note:** Add your deployed Worker URL (`https://<your-worker>.workers.dev/**`) to **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs** for email confirmations and password resets.

---

## API Reference

| Method | Endpoint (Local / Worker) | Description |
| --- | --- | --- |
| `GET` | `/` or `/api` | Health check (`{"message": "ChurnShield AI API is running"}`) |
| `POST` | `/predict` or `/api/predict` | Score a single customer JSON payload (19 features) and return probability, risk band, and top 5 SHAP drivers |
| `POST` | `/predict-batch` or `/api/predict-batch` | Score an uploaded `.csv` file and return sorted customer risk predictions |

### Required Customer Fields (19)

`gender`, `SeniorCitizen`, `Partner`, `Dependents`, `tenure`, `PhoneService`, `MultipleLines`, `InternetService`, `OnlineSecurity`, `OnlineBackup`, `DeviceProtection`, `TechSupport`, `StreamingTV`, `StreamingMovies`, `Contract`, `PaperlessBilling`, `PaymentMethod`, `MonthlyCharges`, `TotalCharges` *(plus optional `customerID` in batch CSV uploads)*.

---

## License

This project is open source and available for educational and portfolio use.
