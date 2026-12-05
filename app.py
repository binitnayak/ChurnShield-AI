from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import pandas as pd
import joblib
import shap

app = FastAPI(
    title="ChurnShield AI",
    description="Customer Churn Prediction API",
    version="1.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained Logistic Regression model & scaler
model = joblib.load("artifacts/logistic_model.pkl")
scaler = joblib.load("artifacts/logistic_scaler.pkl")

# Load original feature columns
feature_columns = joblib.load("artifacts/feature_columns.pkl")

# Create SHAP Explainer for Logistic Regression
background = np.zeros((1, len(feature_columns)))
explainer = shap.LinearExplainer(model, background)


# Customer input schema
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


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "ChurnShield AI API is running"
    }


# Prediction endpoint
@app.post("/predict")
def predict_churn(customer: CustomerData):

    # Convert input into DataFrame
    data = pd.DataFrame([
        customer.model_dump()
    ])

    # Apply same encoding as training
    data = pd.get_dummies(
        data,
        drop_first=True,
        dtype=int
    )

    # Match training feature columns and order
    data = data.reindex(
        columns=feature_columns,
        fill_value=0
    )

    # Scale features for Logistic Regression
    scaled_data = scaler.transform(data)

    # Predict churn
    prediction = int(model.predict(scaled_data)[0])
    probability = float(model.predict_proba(scaled_data)[0][1])

    result = "Churn" if prediction == 1 else "No Churn"

    # Risk Classification
    if probability < 0.30:
        risk_level = "Low Risk"
    elif probability < 0.60:
        risk_level = "Medium Risk"
    else:
        risk_level = "High Risk"

    # Calculate SHAP values on scaled features
    shap_values = explainer.shap_values(scaled_data)

    # Handle different SHAP output formats
    if isinstance(shap_values, list):
        values = np.asarray(shap_values[1])[0]
    else:
        arr = np.asarray(shap_values)
        values = arr[0] if arr.ndim == 2 else arr[0, :, 1]

    # Create feature importance DataFrame
    feature_importance = pd.DataFrame({
        "feature": feature_columns,
        "shap_value": values
    })

    # Identify impact on churn
    feature_importance["impact"] = feature_importance["shap_value"].apply(
        lambda x: "Increases Churn" if x > 0 else "Decreases Churn"
    )

    # Select top 5 important features
    top_features = feature_importance.reindex(
        feature_importance["shap_value"]
        .abs()
        .sort_values(ascending=False)
        .index
    ).head(5)

    # Convert explanation into JSON format
    explanation = top_features.to_dict(orient="records")

    # Return API response
    return {
        "prediction": result,
        "churn_probability": round(probability, 4),
        "risk_level": risk_level,
        "explanation": explanation
    }