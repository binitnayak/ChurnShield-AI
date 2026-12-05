import io
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import pandas as pd
import joblib
import shap

app = FastAPI(
    title="ChurnShield AI",
    description="Customer Churn Prediction API",
    version="1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("artifacts/logistic_model.pkl")
scaler = joblib.load("artifacts/logistic_scaler.pkl")
feature_columns = joblib.load("artifacts/feature_columns.pkl")

background = np.zeros((1, len(feature_columns)))
explainer = shap.LinearExplainer(model, background)

REQUIRED_COLUMNS = [
    "gender",
    "SeniorCitizen",
    "Partner",
    "Dependents",
    "tenure",
    "PhoneService",
    "MultipleLines",
    "InternetService",
    "OnlineSecurity",
    "OnlineBackup",
    "DeviceProtection",
    "TechSupport",
    "StreamingTV",
    "StreamingMovies",
    "Contract",
    "PaperlessBilling",
    "PaymentMethod",
    "MonthlyCharges",
    "TotalCharges",
]


class CustomerData(BaseModel):
    gender: str
    SeniorCitizen: int
    Partner: str
    Dependents: str
    tenure: int
    PhoneService: str
    MultipleLines: str
    InternetService: str
    OnlineSecurity: str
    OnlineBackup: str
    DeviceProtection: str
    TechSupport: str
    StreamingTV: str
    StreamingMovies: str
    Contract: str
    PaperlessBilling: str
    PaymentMethod: str
    MonthlyCharges: float
    TotalCharges: float


def get_risk_level(probability: float) -> str:
    if probability < 0.30:
        return "Low Risk"
    if probability < 0.60:
        return "Medium Risk"
    return "High Risk"


def preprocess_dataframe(df: pd.DataFrame) -> np.ndarray:
    work = df[REQUIRED_COLUMNS].copy()
    work["TotalCharges"] = pd.to_numeric(work["TotalCharges"], errors="coerce").fillna(0.0)
    work["MonthlyCharges"] = pd.to_numeric(work["MonthlyCharges"], errors="coerce").fillna(0.0)
    work["tenure"] = pd.to_numeric(work["tenure"], errors="coerce").fillna(0).astype(int)
    work["SeniorCitizen"] = pd.to_numeric(work["SeniorCitizen"], errors="coerce").fillna(0).astype(int)

    encoded = pd.get_dummies(work, drop_first=True, dtype=int)
    aligned = encoded.reindex(columns=feature_columns, fill_value=0)
    return scaler.transform(aligned)


def extract_shap_2d(scaled_data: np.ndarray) -> np.ndarray:
    raw = explainer.shap_values(scaled_data)
    if isinstance(raw, list):
        arr = np.asarray(raw[1])
    else:
        arr = np.asarray(raw)
        if arr.ndim == 3:
            arr = arr[:, :, 1]
    return arr


@app.get("/")
def home():
    return {"message": "ChurnShield AI API is running"}


@app.post("/predict")
def predict_churn(customer: CustomerData):
    input_df = pd.DataFrame([customer.model_dump()])
    scaled_data = preprocess_dataframe(input_df)

    prediction = int(model.predict(scaled_data)[0])
    probability = float(model.predict_proba(scaled_data)[0][1])
    result = "Churn" if prediction == 1 else "No Churn"
    risk_level = get_risk_level(probability)

    values = extract_shap_2d(scaled_data)[0]

    feature_importance = pd.DataFrame({
        "feature": feature_columns,
        "shap_value": values,
    })
    feature_importance["impact"] = feature_importance["shap_value"].apply(
        lambda x: "Increases Churn" if x > 0 else "Decreases Churn"
    )

    top_features = feature_importance.reindex(
        feature_importance["shap_value"].abs().sort_values(ascending=False).index
    ).head(5)

    return {
        "prediction": result,
        "churn_probability": round(probability, 4),
        "risk_level": risk_level,
        "explanation": top_features.to_dict(orient="records"),
    }


@app.post("/predict-batch")
async def predict_batch(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file.")

    try:
        raw_bytes = await file.read()
        df = pd.read_csv(io.StringIO(raw_bytes.decode("utf-8-sig")))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid CSV file: {exc}")

    if df.empty:
        raise HTTPException(status_code=400, detail="CSV file contains no rows.")

    missing = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {', '.join(missing)}",
        )

    scaled_data = preprocess_dataframe(df)
    preds = model.predict(scaled_data)
    probs = model.predict_proba(scaled_data)[:, 1]
    shap_2d = extract_shap_2d(scaled_data)

    rows = []
    for i, prob in enumerate(probs):
        p = float(prob)
        row_shap = shap_2d[i]
        top_idx = int(np.argmax(np.abs(row_shap)))

        cust_id = (
            str(df.iloc[i]["customerID"])
            if "customerID" in df.columns and pd.notna(df.iloc[i]["customerID"])
            else f"ROW-{i + 1}"
        )

        rows.append({
            "row": i + 1,
            "customer_id": cust_id,
            "prediction": "Churn" if int(preds[i]) == 1 else "No Churn",
            "churn_probability": round(p, 4),
            "risk_level": get_risk_level(p),
            "top_feature": str(feature_columns[top_idx]),
            "top_shap": round(float(row_shap[top_idx]), 4),
        })

    rows.sort(key=lambda r: r["churn_probability"], reverse=True)

    return {
        "total_customers": len(rows),
        "high_risk_count": sum(1 for r in rows if r["risk_level"] == "High Risk"),
        "results": rows,
    }