import { useState, useEffect, useCallback } from "react";
import "./App.css";

const DEFAULT_API =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://127.0.0.1:8000"
    : "/api");
const NUMERIC = ["SeniorCitizen", "tenure", "MonthlyCharges", "TotalCharges"];

const DEFAULT_CUSTOMER = {
  gender: "Female",
  SeniorCitizen: 0,
  Partner: "Yes",
  Dependents: "No",
  tenure: 12,
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "DSL",
  OnlineSecurity: "Yes",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "Yes",
  StreamingTV: "No",
  StreamingMovies: "No",
  Contract: "One year",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 65.5,
  TotalCharges: 786,
};

const PRESETS = {
  highRisk: {
    ...DEFAULT_CUSTOMER,
    tenure: 2,
    Contract: "Month-to-month",
    InternetService: "Fiber optic",
    OnlineSecurity: "No",
    TechSupport: "No",
    PaymentMethod: "Electronic check",
    MonthlyCharges: 95.5,
    TotalCharges: 191,
  },
  lowRisk: {
    ...DEFAULT_CUSTOMER,
    tenure: 60,
    Contract: "Two year",
    InternetService: "DSL",
    OnlineSecurity: "Yes",
    TechSupport: "Yes",
    PaymentMethod: "Bank transfer (automatic)",
    MonthlyCharges: 68.0,
    TotalCharges: 4080,
  },
  loyal: {
    ...DEFAULT_CUSTOMER,
    tenure: 70,
    Contract: "Two year",
    InternetService: "DSL",
    OnlineSecurity: "Yes",
    OnlineBackup: "Yes",
    DeviceProtection: "Yes",
    TechSupport: "Yes",
    PaymentMethod: "Credit card (automatic)",
    MonthlyCharges: 74.5,
    TotalCharges: 5215,
  },
};

const SAMPLE_CUSTOMERS = [
  {
    id: "CUST-1042",
    label: "High Risk Profile",
    segment: "Month-to-month · Fiber optic",
    tenure: "2 mos",
    monthly: "$95.50",
    presetKey: "highRisk",
  },
  {
    id: "CUST-2089",
    label: "Low Risk Profile",
    segment: "Two year · DSL",
    tenure: "60 mos",
    monthly: "$68.00",
    presetKey: "lowRisk",
  },
  {
    id: "CUST-3114",
    label: "Long-Term Loyal Profile",
    segment: "Two year · Full Support",
    tenure: "70 mos",
    monthly: "$74.50",
    presetKey: "loyal",
  },
];

const FIELDS = [
  ["tenure", "Tenure (months)", null],
  ["MonthlyCharges", "Monthly Charges ($)", null],
  ["TotalCharges", "Total Charges ($)", null],
  ["Contract", "Contract Type", ["Month-to-month", "One year", "Two year"]],
  ["InternetService", "Internet Service", ["DSL", "Fiber optic", "No"]],
  ["PaymentMethod", "Payment Method", ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"]],
  ["gender", "Gender", ["Female", "Male"]],
  ["SeniorCitizen", "Senior Citizen", [0, 1]],
  ["Partner", "Partner", ["Yes", "No"]],
  ["Dependents", "Dependents", ["Yes", "No"]],
  ["PhoneService", "Phone Service", ["Yes", "No"]],
  ["MultipleLines", "Multiple Lines", ["No", "Yes", "No phone service"]],
  ["OnlineSecurity", "Online Security", ["Yes", "No", "No internet service"]],
  ["OnlineBackup", "Online Backup", ["Yes", "No", "No internet service"]],
  ["DeviceProtection", "Device Protection", ["Yes", "No", "No internet service"]],
  ["TechSupport", "Tech Support", ["Yes", "No", "No internet service"]],
  ["StreamingTV", "Streaming TV", ["Yes", "No", "No internet service"]],
  ["StreamingMovies", "Streaming Movies", ["Yes", "No", "No internet service"]],
  ["PaperlessBilling", "Paperless Billing", ["Yes", "No"]],
];

function App({ user, onSignOut }) {
  const [apiUrl, setApiUrl] = useState(DEFAULT_API);
  const [customer, setCustomer] = useState(DEFAULT_CUSTOMER);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiOnline, setApiOnline] = useState(false);
  const [latency, setLatency] = useState(null);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [csvFile, setCsvFile] = useState(null);
  const [batchData, setBatchData] = useState(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [batchSearch, setBatchSearch] = useState("");

  const checkApi = useCallback(
    async (targetUrl = apiUrl) => {
      const cleanUrl = targetUrl.trim().replace(/\/+$/, "");
      const start = performance.now();
      try {
        const res = await fetch(`${cleanUrl}/`);
        const ms = Math.round(performance.now() - start);
        setApiOnline(res.ok);
        if (res.ok) setLatency(ms);
      } catch {
        setApiOnline(false);
        setLatency(null);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    document.title = "ChurnShield AI · Churn Prediction Dashboard";
  }, []);

  useEffect(() => {
    let active = true;
    const cleanUrl = apiUrl.trim().replace(/\/+$/, "");
    const start = performance.now();
    fetch(`${cleanUrl}/`)
      .then((res) => {
        if (!active) return;
        const ms = Math.round(performance.now() - start);
        setApiOnline(res.ok);
        if (res.ok) setLatency(ms);
      })
      .catch(() => {
        if (!active) return;
        setApiOnline(false);
        setLatency(null);
      });
    return () => {
      active = false;
    };
  }, [apiUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomer((prev) => ({
      ...prev,
      [name]: NUMERIC.includes(name) ? Number(value) : value,
    }));
  };

  const loadPresetAndOpenDashboard = (presetKey) => {
    if (PRESETS[presetKey]) {
      setCustomer(PRESETS[presetKey]);
      setResult(null);
      setError("");
    }
    setActiveNav("Dashboard");
  };

  const predictChurn = async () => {
    const cleanUrl = apiUrl.trim().replace(/\/+$/, "");
    setLoading(true);
    setError("");
    const start = performance.now();

    try {
      const response = await fetch(`${cleanUrl}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer),
      });

      const data = await response.json();
      const ms = Math.round(performance.now() - start);

      if (!response.ok) {
        throw new Error(JSON.stringify(data.detail || data));
      }

      setResult(data);
      setApiOnline(true);
      setLatency(ms);
    } catch (err) {
      setError(`Backend connection failed at ${cleanUrl}. Make sure FastAPI is running.`);
      setApiOnline(false);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBatchUpload = async () => {
    if (!csvFile) {
      setBatchError("Please select a .csv file first.");
      return;
    }

    const cleanUrl = apiUrl.trim().replace(/\/+$/, "");
    setBatchLoading(true);
    setBatchError("");

    try {
      const formData = new FormData();
      formData.append("file", csvFile);

      const res = await fetch(`${cleanUrl}/predict-batch`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Batch prediction failed.");
      }

      setBatchData(data);
      setRiskFilter("All");
      setBatchSearch("");
      setApiOnline(true);
    } catch (err) {
      setBatchError(err.message || "Batch upload failed.");
      console.error(err);
    } finally {
      setBatchLoading(false);
    }
  };

  const downloadSampleCsv = () => {
    const headers = [
      "customerID",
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

    const sampleRows = [
      [
        "CUST-1042",
        "Female",
        0,
        "No",
        "No",
        2,
        "Yes",
        "No",
        "Fiber optic",
        "No",
        "No",
        "No",
        "No",
        "Yes",
        "No",
        "Month-to-month",
        "Yes",
        "Electronic check",
        95.5,
        191,
      ],
      [
        "CUST-2089",
        "Male",
        0,
        "Yes",
        "Yes",
        60,
        "Yes",
        "Yes",
        "DSL",
        "Yes",
        "Yes",
        "Yes",
        "Yes",
        "No",
        "No",
        "Two year",
        "No",
        "Bank transfer (automatic)",
        68.0,
        4080,
      ],
      [
        "CUST-3114",
        "Female",
        1,
        "Yes",
        "No",
        36,
        "Yes",
        "No",
        "DSL",
        "Yes",
        "No",
        "Yes",
        "No",
        "No",
        "No",
        "One year",
        "Yes",
        "Credit card (automatic)",
        58.2,
        2095.2,
      ],
    ];

    const csvContent = [
      headers.join(","),
      ...sampleRows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadBatchCsv = () => {
    if (!batchData?.results?.length) return;
    const headers = [
      "row",
      "customer_id",
      "prediction",
      "churn_probability",
      "risk_level",
      "top_feature",
      "top_shap",
    ];
    const lines = [
      headers.join(","),
      ...batchData.results.map((r) =>
        headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "churn_predictions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const cleaned = apiUrl.trim().replace(/\/+$/, "") || DEFAULT_API;
    setApiUrl(cleaned);
    setSettingsSaved(true);
    checkApi(cleaned);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const probPercent = result ? (result.churn_probability * 100).toFixed(1) : "0.0";
  const isChurn = result?.prediction === "Churn";

  const getImpactTag = (val) => {
    const abs = Math.abs(val);
    if (abs >= 1.0) return "High";
    if (abs >= 0.4) return "Medium";
    return "Low";
  };

  const maxShapAbs = result?.explanation?.length
    ? Math.max(...result.explanation.map((x) => Math.abs(x.shap_value)), 0.1)
    : 0.1;

  const batchTotal = batchData?.total_customers || 1;
  const batchHighCount = batchData?.high_risk_count || 0;
  const batchMedCount =
    batchData?.results?.filter((r) => r.risk_level === "Medium Risk").length || 0;
  const batchLowCount =
    batchData?.results?.filter((r) => r.risk_level === "Low Risk").length || 0;

  const batchHighPct = batchData ? ((batchHighCount / batchTotal) * 100).toFixed(1) : "0.0";
  const batchMedPct = batchData ? ((batchMedCount / batchTotal) * 100).toFixed(1) : "0.0";
  const batchLowPct = batchData ? ((batchLowCount / batchTotal) * 100).toFixed(1) : "0.0";

  const filteredBatchRows =
    batchData?.results?.filter((r) => {
      const matchesRisk = riskFilter === "All" || r.risk_level === riskFilter;
      const q = batchSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        String(r.customer_id).toLowerCase().includes(q) ||
        String(r.top_feature).toLowerCase().includes(q);
      return matchesRisk && matchesSearch;
    }) || [];

  const displayName =
    user?.user_metadata?.full_name || user?.email || "Authenticated User";

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="shield-logo">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
            </svg>
          </div>
          <div>
            <h2>ChurnShield AI</h2>
            <span>AI ANALYTICS</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {[
            ["Dashboard", "▦"],
            ["Customers", "👥"],
            ["Reports", "📊"],
            ["Settings", "⚙"],
            ["Integrations", "🔗"],
          ].map(([label, icon]) => (
            <button
              key={label}
              type="button"
              className={`nav-link ${activeNav === label ? "active" : ""}`}
              onClick={() => setActiveNav(label)}
            >
              <span className="nav-icon">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-footer">
            <span className={`dot ${apiOnline ? "online" : "offline"}`}></span>
            <span>{apiOnline ? "FastAPI Connected" : "FastAPI Offline"}</span>
          </div>

          <div className="sidebar-user">
            <div className="sidebar-user-meta">
              <span className="sidebar-user-label">Signed in as</span>
              <strong title={user?.email || displayName}>{displayName}</strong>
            </div>
            <div className="sidebar-user-actions">
              <a className="sidebar-landing-link" href="/landing.html">
                Landing
              </a>
              {onSignOut && (
                <button
                  type="button"
                  className="btn-signout"
                  onClick={onSignOut}
                >
                  Sign out
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="top-header">
          <h1>
            {activeNav === "Dashboard"
              ? "Churn Prediction Dashboard"
              : `ChurnShield AI · ${activeNav}`}
          </h1>

          <div className="model-pill-group">
            <span className="pill-light">Logistic Regression Model</span>
            <span className="pill-dark">SHAP v1.0</span>
          </div>
        </header>

        <section className="kpi-grid">
          <div className="kpi-card">
            <h3>1. Model Logistic Regression</h3>
            <div className="kpi-metrics">
              <div>
                <p>Model Accuracy</p>
                <strong>80.0%</strong>
              </div>
              <div>
                <p>Classification</p>
                <strong>Binary</strong>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <h3>2. Explainability SHAP</h3>
            <p className="kpi-single">Feature Impact Analyzed</p>
          </div>

          <div className="kpi-card">
            <h3>3. API Status {apiOnline ? "Connected" : "Offline"}</h3>
            <div className="kpi-status-block">
              <strong className={apiOnline ? "text-green" : "text-red"}>
                {apiOnline ? "Live" : "Disconnected"}
              </strong>
              <p>
                {apiOnline
                  ? `Live${latency !== null ? `, ${latency}ms Latency` : ""}`
                  : "Run uvicorn app:app --reload"}
              </p>
            </div>
          </div>
        </section>

        {activeNav === "Dashboard" && (
          <>
            <section className="workspace-grid">
              <div className="card">
                <div className="card-header">
                  <div>
                    <h2>Customer Information</h2>
                    <p className="card-subtitle">Customer Details</p>
                  </div>
                  <span className="feature-badge">#19 FEATURES</span>
                </div>

                <div className="preset-bar">
                  <span>Quick Fill:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomer(PRESETS.highRisk);
                      setResult(null);
                    }}
                  >
                    High Risk Sample
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomer(PRESETS.lowRisk);
                      setResult(null);
                    }}
                  >
                    Low Risk Sample
                  </button>
                </div>

                <div className="form-grid">
                  {FIELDS.map(([name, label, options]) => (
                    <div className="form-group" key={name}>
                      <label htmlFor={name}>{label}</label>
                      {options ? (
                        <select
                          id={name}
                          name={name}
                          value={customer[name]}
                          onChange={handleChange}
                        >
                          {options.map((opt) => (
                            <option key={opt} value={opt}>
                              {name === "SeniorCitizen"
                                ? opt === 1
                                  ? "Yes (1)"
                                  : "No (0)"
                                : opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={name}
                          type="number"
                          name={name}
                          value={customer[name]}
                          onChange={handleChange}
                          min="0"
                          step="any"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-predict"
                  onClick={predictChurn}
                  disabled={loading}
                >
                  {loading ? "Analyzing Customer..." : "Predict Churn"}
                </button>

                {error && <p className="error-msg">{error}</p>}
              </div>

              <div className="card result-card">
                <div className="card-header">
                  <div>
                    <h2>Prediction Result</h2>
                    <p className="card-subtitle">Prediction & Analysis</p>
                  </div>
                </div>

                {!result ? (
                  <div className="empty-placeholder">
                    <div className="placeholder-icon">✦</div>
                    <h3>Ready to Analyze</h3>
                    <p>
                      Enter customer details on the left and click{" "}
                      <strong>Predict Churn</strong> to view risk score and SHAP feature impacts.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="risk-hero">
                      <span className={`risk-status ${isChurn ? "status-danger" : "status-safe"}`}>
                        {isChurn ? "AT RISK" : "LOW RISK"}
                      </span>
                      <span className={`risk-percent ${isChurn ? "status-danger" : "status-safe"}`}>
                        {probPercent}%
                      </span>
                    </div>

                    <div className="progress-track">
                      <div
                        className={`progress-bar ${isChurn ? "bar-danger" : "bar-safe"}`}
                        style={{ width: `${Math.min(100, result.churn_probability * 100)}%` }}
                      ></div>
                    </div>

                    <p className="risk-caption">
                      {result.risk_level} ({result.prediction})
                    </p>

                    <div className="shap-section">
                      <h3>SHAP Explanation</h3>
                      <p className="shap-subtitle">Top Feature Impacts (Visual Bar)</p>

                      <div className="shap-list">
                        {result.explanation?.map((item, idx) => {
                          const increases = item.shap_value > 0;
                          const barWidth = Math.min(
                            100,
                            (Math.abs(item.shap_value) / maxShapAbs) * 100
                          );

                          return (
                            <div className="shap-row-viz" key={idx}>
                              <div className="shap-row-top">
                                <span className="shap-feature">{item.feature}</span>

                                <div className="shap-right">
                                  <span className="shap-level">{getImpactTag(item.shap_value)}</span>
                                  <span className={`shap-triangle ${increases ? "tri-up" : "tri-down"}`}>
                                    {increases ? "▲" : "▼"}
                                  </span>
                                  <span className="shap-val">
                                    {increases ? "+" : ""}
                                    {item.shap_value.toFixed(2)}
                                  </span>
                                </div>
                              </div>

                              <div className="shap-bar-track">
                                <div
                                  className={`shap-bar-fill ${increases ? "shap-bar-up" : "shap-bar-down"}`}
                                  style={{ width: `${barWidth}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>

            <section className="card batch-card">
              <div className="card-header">
                <div>
                  <h2>Batch CSV Prediction</h2>
                  <p className="card-subtitle">Score multiple customers at once (highest risk first)</p>
                </div>
                <span className="feature-badge">BULK MODE</span>
              </div>

              <div className="batch-controls">
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => {
                    setCsvFile(e.target.files?.[0] || null);
                    setRiskFilter("All");
                    setBatchSearch("");
                  }}
                />
                <button
                  type="button"
                  className="btn-predict batch-btn"
                  onClick={handleBatchUpload}
                  disabled={batchLoading}
                >
                  {batchLoading ? "Scoring CSV..." : "Upload & Predict CSV"}
                </button>
                <button type="button" className="btn-secondary" onClick={downloadSampleCsv}>
                  Download Sample CSV
                </button>
                {batchData?.results?.length > 0 && (
                  <button type="button" className="btn-secondary" onClick={downloadBatchCsv}>
                    Download Results CSV
                  </button>
                )}
              </div>

              {batchError && <p className="error-msg">{batchError}</p>}

              {batchData && (
                <>
                  <div className="batch-summary">
                    <span>
                      Total Scored: <strong>{batchData.total_customers}</strong>
                    </span>
                    <span>
                      High Risk:{" "}
                      <strong className="text-red">
                        {batchHighCount} ({batchHighPct}%)
                      </strong>
                    </span>
                    <span>
                      Medium Risk:{" "}
                      <strong>
                        {batchMedCount} ({batchMedPct}%)
                      </strong>
                    </span>
                    <span>
                      Low Risk:{" "}
                      <strong className="text-green">
                        {batchLowCount} ({batchLowPct}%)
                      </strong>
                    </span>
                  </div>

                  <div
                    className="risk-dist-bar"
                    title={`High: ${batchHighPct}%, Medium: ${batchMedPct}%, Low: ${batchLowPct}%`}
                  >
                    <div className="seg-high" style={{ width: `${batchHighPct}%` }}></div>
                    <div className="seg-med" style={{ width: `${batchMedPct}%` }}></div>
                    <div className="seg-low" style={{ width: `${batchLowPct}%` }}></div>
                  </div>

                  <div className="batch-toolbar">
                    <div className="filter-pills">
                      {["All", "High Risk", "Medium Risk", "Low Risk"].map((level) => (
                        <button
                          key={level}
                          type="button"
                          className={`filter-pill ${riskFilter === level ? "active" : ""}`}
                          onClick={() => setRiskFilter(level)}
                        >
                          {level}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      className="batch-search"
                      value={batchSearch}
                      onChange={(e) => setBatchSearch(e.target.value)}
                      placeholder="Search customer ID or driver..."
                    />
                  </div>

                  <div className="table-wrap">
                    <table className="batch-table">
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Prediction</th>
                          <th>Probability</th>
                          <th>Risk Level</th>
                          <th>Top Driver</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBatchRows.length === 0 ? (
                          <tr>
                            <td colSpan="5">No matching customers found for this filter.</td>
                          </tr>
                        ) : (
                          filteredBatchRows.map((r) => (
                            <tr key={`${r.customer_id}-${r.row}`}>
                              <td>{r.customer_id}</td>
                              <td>{r.prediction}</td>
                              <td>{(r.churn_probability * 100).toFixed(1)}%</td>
                              <td>{r.risk_level}</td>
                              <td>{r.top_feature}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          </>
        )}

        {activeNav === "Customers" && (
          <section className="card">
            <div className="card-header">
              <div>
                <h2>Sample Customer Profiles</h2>
                <p className="card-subtitle">Load a customer profile directly into the predictor</p>
              </div>
              <span className="feature-badge">3 PROFILES</span>
            </div>

            <div className="subpage-list">
              {SAMPLE_CUSTOMERS.map((item) => (
                <div className="subpage-row" key={item.id}>
                  <div>
                    <strong>
                      {item.id} · {item.label}
                    </strong>
                    <p>
                      {item.segment} · Tenure: {item.tenure} · Monthly: {item.monthly}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => loadPresetAndOpenDashboard(item.presetKey)}
                  >
                    Load in Dashboard →
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeNav === "Reports" && (
          <section className="workspace-grid">
            <div className="card">
              <div className="card-header">
                <div>
                  <h2>Model Evaluation Summary</h2>
                  <p className="card-subtitle">Baseline & Risk Thresholds</p>
                </div>
                <span className="feature-badge">80.0% ACC</span>
              </div>

              <div className="subpage-list">
                <div className="subpage-row">
                  <div>
                    <strong>Algorithm</strong>
                    <p>Logistic Regression with standard feature scaling</p>
                  </div>
                  <span className="tag-pill">Classifier</span>
                </div>
                <div className="subpage-row">
                  <div>
                    <strong>Risk Bands</strong>
                    <p>Low Risk (&lt; 30%) · Medium Risk (30%–59.9%) · High Risk (≥ 60%)</p>
                  </div>
                  <span className="tag-pill">3 Tiers</span>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h2>Latest Prediction Snapshot</h2>
                  <p className="card-subtitle">Most recent run from Dashboard</p>
                </div>
              </div>

              {!result ? (
                <div className="empty-placeholder">
                  <p>No prediction run yet. Go to Dashboard and click Predict Churn.</p>
                </div>
              ) : (
                <div className="subpage-list">
                  <div className="subpage-row">
                    <div>
                      <strong>Prediction & Risk</strong>
                      <p>
                        {result.prediction} · {result.risk_level}
                      </p>
                    </div>
                    <strong>{probPercent}%</strong>
                  </div>
                  <div className="subpage-row">
                    <div>
                      <strong>Top SHAP Driver</strong>
                      <p>{result.explanation?.[0]?.feature || "N/A"}</p>
                    </div>
                    <strong>
                      {result.explanation?.[0]?.shap_value > 0 ? "+" : ""}
                      {result.explanation?.[0]?.shap_value?.toFixed(2) ?? "0.00"}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {activeNav === "Settings" && (
          <section className="card">
            <div className="card-header">
              <div>
                <h2>Backend & Connection Settings</h2>
                <p className="card-subtitle">Configure FastAPI base endpoint</p>
              </div>
            </div>

            <form className="settings-form" onSubmit={handleSaveSettings}>
              <div className="form-group">
                <label htmlFor="apiUrlInput">FastAPI Base URL</label>
                <input
                  id="apiUrlInput"
                  type="text"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="http://127.0.0.1:8000"
                />
              </div>

              <div className="settings-actions">
                <button type="submit" className="btn-predict">
                  Save & Test Connection
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setApiUrl(DEFAULT_API);
                    checkApi(DEFAULT_API);
                  }}
                >
                  Reset Default
                </button>
              </div>

              {settingsSaved && (
                <p className="success-msg">API settings updated and connection checked.</p>
              )}
            </form>
          </section>
        )}

        {activeNav === "Integrations" && (
          <section className="card">
            <div className="card-header">
              <div>
                <h2>API & Model Artifacts</h2>
                <p className="card-subtitle">Connected services and serialized artifacts</p>
              </div>
              <span className="feature-badge">FASTAPI + SHAP</span>
            </div>

            <div className="subpage-list">
              <div className="subpage-row">
                <div>
                  <strong>POST {apiUrl.trim().replace(/\/+$/, "")}/predict</strong>
                  <p>Accepts 19 customer fields, runs one-hot encoding, scaling, prediction & SHAP</p>
                </div>
                <span className={`tag-pill ${apiOnline ? "tag-ok" : ""}`}>
                  {apiOnline ? "Reachable" : "Offline"}
                </span>
              </div>
              <div className="subpage-row">
                <div>
                  <strong>POST {apiUrl.trim().replace(/\/+$/, "")}/predict-batch</strong>
                  <p>Scores bulk CSV customer rows and returns sorted churn risks</p>
                </div>
                <span className={`tag-pill ${apiOnline ? "tag-ok" : ""}`}>
                  {apiOnline ? "Ready" : "Offline"}
                </span>
              </div>
              <div className="subpage-row">
                <div>
                  <strong>Model Artifacts</strong>
                  <p>logistic_model.pkl · logistic_scaler.pkl · feature_columns.pkl</p>
                </div>
                <span className="tag-pill">Artifacts</span>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;

