import MODEL from "./model-params.js";

const REQUIRED_COLUMNS = [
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
];

const NUMERIC_SET = new Set([
  "SeniorCitizen",
  "tenure",
  "MonthlyCharges",
  "TotalCharges",
]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...CORS_HEADERS,
    },
  });
}

function toNumber(val, isInt = false) {
  if (val === null || val === undefined || String(val).trim() === "") {
    return 0;
  }
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return isInt ? Math.trunc(num) : num;
}

function getRiskLevel(probability) {
  if (probability < 0.3) return "Low Risk";
  if (probability < 0.6) return "Medium Risk";
  return "High Risk";
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

export function scoreCustomer(row) {
  const { featureColumns, mean, scale, coef, intercept } = MODEL;
  const n = featureColumns.length;
  const shapValues = new Array(n);
  let z = intercept;

  for (let i = 0; i < n; i++) {
    const col = featureColumns[i];
    let raw = 0;

    if (NUMERIC_SET.has(col)) {
      raw = toNumber(row[col], col === "SeniorCitizen" || col === "tenure");
    } else {
      const sep = col.indexOf("_");
      const base = col.slice(0, sep);
      const expectedCat = col.slice(sep + 1);
      raw = String(row[base] ?? "") === expectedCat ? 1 : 0;
    }

    const scaled = (raw - mean[i]) / scale[i];
    z += scaled * coef[i];
    shapValues[i] = coef[i] * scaled;
  }

  const probability = 1 / (1 + Math.exp(-z));
  const prediction = probability >= 0.5 ? "Churn" : "No Churn";
  const riskLevel = getRiskLevel(probability);

  return { probability, prediction, riskLevel, shapValues };
}

function parseCsvLine(line) {
  const fields = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const rawLines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (rawLines.length === 0) return { headers: [], rows: [] };

  const headers = parseCsvLine(rawLines[0]).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < rawLines.length; i++) {
    const vals = parseCsvLine(rawLines[i]);
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = vals[j] !== undefined ? vals[j].trim() : "";
    }
    rows.push(obj);
  }
  return { headers, rows };
}

async function handlePredict(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ detail: "Invalid JSON payload." }, 400);
  }

  const missing = REQUIRED_COLUMNS.filter(
    (col) => body[col] === undefined || body[col] === null
  );
  if (missing.length > 0) {
    return jsonResponse(
      { detail: `Missing required fields: ${missing.join(", ")}` },
      422
    );
  }

  const { probability, prediction, riskLevel, shapValues } =
    scoreCustomer(body);

  const explanation = MODEL.featureColumns
    .map((feature, idx) => ({
      feature,
      shap_value: shapValues[idx],
      impact: shapValues[idx] > 0 ? "Increases Churn" : "Decreases Churn",
    }))
    .sort((a, b) => Math.abs(b.shap_value) - Math.abs(a.shap_value))
    .slice(0, 5);

  return jsonResponse({
    prediction,
    churn_probability: round4(probability),
    risk_level: riskLevel,
    explanation,
  });
}

async function handlePredictBatch(request) {
  let formData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ detail: "Expected multipart/form-data upload." }, 400);
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return jsonResponse({ detail: "Please upload a valid .csv file." }, 400);
  }

  if (!file.name || !file.name.toLowerCase().endsWith(".csv")) {
    return jsonResponse({ detail: "Please upload a valid .csv file." }, 400);
  }

  let parsed;
  try {
    const text = await file.text();
    parsed = parseCsv(text);
  } catch (err) {
    return jsonResponse({ detail: `Invalid CSV file: ${err.message}` }, 400);
  }

  if (parsed.rows.length === 0) {
    return jsonResponse({ detail: "CSV file contains no rows." }, 400);
  }

  const missing = REQUIRED_COLUMNS.filter(
    (col) => !parsed.headers.includes(col)
  );
  if (missing.length > 0) {
    return jsonResponse(
      { detail: `Missing required columns: ${missing.join(", ")}` },
      400
    );
  }

  const results = parsed.rows.map((row, idx) => {
    const { probability, prediction, riskLevel, shapValues } =
      scoreCustomer(row);

    let topIdx = 0;
    let maxAbs = Math.abs(shapValues[0]);
    for (let k = 1; k < shapValues.length; k++) {
      const absVal = Math.abs(shapValues[k]);
      if (absVal > maxAbs) {
        maxAbs = absVal;
        topIdx = k;
      }
    }

    const rawId = row.customerID;
    const customerId =
      rawId && String(rawId).trim() !== ""
        ? String(rawId).trim()
        : `ROW-${idx + 1}`;

    return {
      row: idx + 1,
      customer_id: customerId,
      prediction,
      churn_probability: round4(probability),
      risk_level: riskLevel,
      top_feature: MODEL.featureColumns[topIdx],
      top_shap: round4(shapValues[topIdx]),
    };
  });

  results.sort((a, b) => b.churn_probability - a.churn_probability);

  return jsonResponse({
    total_customers: results.length,
    high_risk_count: results.filter((r) => r.risk_level === "High Risk").length,
    results,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS" && path.startsWith("/api")) {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      if (
        request.method === "GET" &&
        (path === "/api" || path === "/api/")
      ) {
        return jsonResponse({ message: "ChurnShield AI API is running" });
      }

      if (request.method === "POST" && path === "/api/predict") {
        return await handlePredict(request);
      }

      if (request.method === "POST" && path === "/api/predict-batch") {
        return await handlePredictBatch(request);
      }

      if (path.startsWith("/api/")) {
        return jsonResponse({ detail: "Not found" }, 404);
      }
    } catch (err) {
      console.error(
        JSON.stringify({ event: "worker_api_error", path, error: err.message })
      );
      return jsonResponse({ detail: "Internal server error" }, 500);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", { status: 404 });
  },
};
