
from fastapi import FastAPI
from pydantic import BaseModel
import pandas as pd
import joblib

app = FastAPI(
    title="ChurnShield AI",
    description="Customer Churn Prediction API",
    version="1.0"
)

# Load trained model
model = joblib.load("artifacts/churn_model.pkl")

# Load original feature columns
feature_columns = joblib.load(
    "artifacts/feature_columns.pkl"
)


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


@app.get("/")
def home():
    return {
        "message": "ChurnShield AI API is running"
    }


@app.post("/predict")
def predict_churn(customer: CustomerData):

    # Convert input into DataFrame
    data = pd.DataFrame([customer.model_dump()])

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

    # Predict churn
    prediction = int(model.predict(data)[0])

    probability = float(
        model.predict_proba(data)[0][1]
    )

    result = "Churn" if prediction == 1 else "No Churn"

    return {
        "prediction": result,
        "churn_probability": round(probability, 4)
    }
