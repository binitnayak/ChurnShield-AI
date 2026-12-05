// import { useState, useEffect, useCallback } from "react";
// import "./App.css";

// const DEFAULT_API = "http://127.0.0.1:8000";
// const NUMERIC = ["SeniorCitizen", "tenure", "MonthlyCharges", "TotalCharges"];

// const DEFAULT_CUSTOMER = {
//   gender: "Female",
//   SeniorCitizen: 0,
//   Partner: "Yes",
//   Dependents: "No",
//   tenure: 12,
//   PhoneService: "Yes",
//   MultipleLines: "No",
//   InternetService: "DSL",
//   OnlineSecurity: "Yes",
//   OnlineBackup: "No",
//   DeviceProtection: "No",
//   TechSupport: "Yes",
//   StreamingTV: "No",
//   StreamingMovies: "No",
//   Contract: "One year",
//   PaperlessBilling: "Yes",
//   PaymentMethod: "Electronic check",
//   MonthlyCharges: 65.5,
//   TotalCharges: 786,
// };

// const PRESETS = {
//   highRisk: {
//     ...DEFAULT_CUSTOMER,
//     tenure: 2,
//     Contract: "Month-to-month",
//     InternetService: "Fiber optic",
//     OnlineSecurity: "No",
//     TechSupport: "No",
//     PaymentMethod: "Electronic check",
//     MonthlyCharges: 95.5,
//     TotalCharges: 191,
//   },
//   lowRisk: {
//     ...DEFAULT_CUSTOMER,
//     tenure: 60,
//     Contract: "Two year",
//     InternetService: "DSL",
//     OnlineSecurity: "Yes",
//     TechSupport: "Yes",
//     PaymentMethod: "Bank transfer (automatic)",
//     MonthlyCharges: 68.0,
//     TotalCharges: 4080,
//   },
//   loyal: {
//     ...DEFAULT_CUSTOMER,
//     tenure: 70,
//     Contract: "Two year",
//     InternetService: "DSL",
//     OnlineSecurity: "Yes",
//     OnlineBackup: "Yes",
//     DeviceProtection: "Yes",
//     TechSupport: "Yes",
//     PaymentMethod: "Credit card (automatic)",
//     MonthlyCharges: 74.5,
//     TotalCharges: 5215,
//   },
// };

// const SAMPLE_CUSTOMERS = [
//   {
//     id: "CUST-1042",
//     label: "High Risk Profile",
//     segment: "Month-to-month · Fiber optic",
//     tenure: "2 mos",
//     monthly: "$95.50",
//     presetKey: "highRisk",
//   },
//   {
//     id: "CUST-2089",
//     label: "Low Risk Profile",
//     segment: "Two year · DSL",
//     tenure: "60 mos",
//     monthly: "$68.00",
//     presetKey: "lowRisk",
//   },
//   {
//     id: "CUST-3114",
//     label: "Long-Term Loyal Profile",
//     segment: "Two year · Full Support",
//     tenure: "70 mos",
//     monthly: "$74.50",
//     presetKey: "loyal",
//   },
// ];

// const FIELDS = [
//   ["tenure", "Tenure (months)", null],
//   ["MonthlyCharges", "Monthly Charges ($)", null],
//   ["TotalCharges", "Total Charges ($)", null],
//   ["Contract", "Contract Type", ["Month-to-month", "One year", "Two year"]],
//   ["InternetService", "Internet Service", ["DSL", "Fiber optic", "No"]],
//   ["PaymentMethod", "Payment Method", ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"]],
//   ["gender", "Gender", ["Female", "Male"]],
//   ["SeniorCitizen", "Senior Citizen", [0, 1]],
//   ["Partner", "Partner", ["Yes", "No"]],
//   ["Dependents", "Dependents", ["Yes", "No"]],
//   ["PhoneService", "Phone Service", ["Yes", "No"]],
//   ["MultipleLines", "Multiple Lines", ["No", "Yes", "No phone service"]],
//   ["OnlineSecurity", "Online Security", ["Yes", "No", "No internet service"]],
//   ["OnlineBackup", "Online Backup", ["Yes", "No", "No internet service"]],
//   ["DeviceProtection", "Device Protection", ["Yes", "No", "No internet service"]],
//   ["TechSupport", "Tech Support", ["Yes", "No", "No internet service"]],
//   ["StreamingTV", "Streaming TV", ["Yes", "No", "No internet service"]],
//   ["StreamingMovies", "Streaming Movies", ["Yes", "No", "No internet service"]],
//   ["PaperlessBilling", "Paperless Billing", ["Yes", "No"]],
// ];

// function App() {
//   const [apiUrl, setApiUrl] = useState(DEFAULT_API);
//   const [customer, setCustomer] = useState(DEFAULT_CUSTOMER);
//   const [result, setResult] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [apiOnline, setApiOnline] = useState(false);
//   const [latency, setLatency] = useState(null);
//   const [activeNav, setActiveNav] = useState("Dashboard");
//   const [settingsSaved, setSettingsSaved] = useState(false);

//   const [csvFile, setCsvFile] = useState(null);
//   const [batchData, setBatchData] = useState(null);
//   const [batchLoading, setBatchLoading] = useState(false);
//   const [batchError, setBatchError] = useState("");
//   const [riskFilter, setRiskFilter] = useState("All");
//   const [batchSearch, setBatchSearch] = useState("");

//   const checkApi = useCallback(
//     async (targetUrl = apiUrl) => {
//       const cleanUrl = targetUrl.trim().replace(/\/+$/, "");
//       const start = performance.now();
//       try {
//         const res = await fetch(`${cleanUrl}/`);
//         const ms = Math.round(performance.now() - start);
//         setApiOnline(res.ok);
//         if (res.ok) setLatency(ms);
//       } catch {
//         setApiOnline(false);
//         setLatency(null);
//       }
//     },
//     [apiUrl]
//   );

//   useEffect(() => {
//     checkApi(apiUrl);
//   }, [apiUrl, checkApi]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setCustomer((prev) => ({
//       ...prev,
//       [name]: NUMERIC.includes(name) ? Number(value) : value,
//     }));
//   };

//   const loadPresetAndOpenDashboard = (presetKey) => {
//     if (PRESETS[presetKey]) {
//       setCustomer(PRESETS[presetKey]);
//       setResult(null);
//       setError("");
//     }
//     setActiveNav("Dashboard");
//   };

//   const predictChurn = async () => {
//     const cleanUrl = apiUrl.trim().replace(/\/+$/, "");
//     setLoading(true);
//     setError("");
//     const start = performance.now();

//     try {
//       const response = await fetch(`${cleanUrl}/predict`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(customer),
//       });

//       const data = await response.json();
//       const ms = Math.round(performance.now() - start);

//       if (!response.ok) {
//         throw new Error(JSON.stringify(data.detail || data));
//       }

//       setResult(data);
//       setApiOnline(true);
//       setLatency(ms);
//     } catch (err) {
//       setError(`Backend connection failed at ${cleanUrl}. Make sure FastAPI is running.`);
//       setApiOnline(false);
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleBatchUpload = async () => {
//     if (!csvFile) {
//       setBatchError("Please select a .csv file first.");
//       return;
//     }

//     const cleanUrl = apiUrl.trim().replace(/\/+$/, "");
//     setBatchLoading(true);
//     setBatchError("");

//     try {
//       const formData = new FormData();
//       formData.append("file", csvFile);

//       const res = await fetch(`${cleanUrl}/predict-batch`, {
//         method: "POST",
//         body: formData,
//       });

//       const data = await res.json();
//       if (!res.ok) {
//         throw new Error(data.detail || "Batch prediction failed.");
//       }

//       setBatchData(data);
//       setRiskFilter("All");
//       setBatchSearch("");
//       setApiOnline(true);
//     } catch (err) {
//       setBatchError(err.message || "Batch upload failed.");
//       console.error(err);
//     } finally {
//       setBatchLoading(false);
//     }
//   };

//   const downloadSampleCsv = () => {
//     const headers = [
//       "customerID",
//       "gender",
//       "SeniorCitizen",
//       "Partner",
//       "Dependents",
//       "tenure",
//       "PhoneService",
//       "MultipleLines",
//       "InternetService",
//       "OnlineSecurity",
//       "OnlineBackup",
//       "DeviceProtection",
//       "TechSupport",
//       "StreamingTV",
//       "StreamingMovies",
//       "Contract",
//       "PaperlessBilling",
//       "PaymentMethod",
//       "MonthlyCharges",
//       "TotalCharges",
//     ];

//     const sampleRows = [
//       [
//         "CUST-1042",
//         "Female",
//         0,
//         "No",
//         "No",
//         2,
//         "Yes",
//         "No",
//         "Fiber optic",
//         "No",
//         "No",
//         "No",
//         "No",
//         "Yes",
//         "No",
//         "Month-to-month",
//         "Yes",
//         "Electronic check",
//         95.5,
//         191,
//       ],
//       [
//         "CUST-2089",
//         "Male",
//         0,
//         "Yes",
//         "Yes",
//         60,
//         "Yes",
//         "Yes",
//         "DSL",
//         "Yes",
//         "Yes",
//         "Yes",
//         "Yes",
//         "No",
//         "No",
//         "Two year",
//         "No",
//         "Bank transfer (automatic)",
//         68.0,
//         4080,
//       ],
//       [
//         "CUST-3114",
//         "Female",
//         1,
//         "Yes",
//         "No",
//         36,
//         "Yes",
//         "No",
//         "DSL",
//         "Yes",
//         "No",
//         "Yes",
//         "No",
//         "No",
//         "No",
//         "One year",
//         "Yes",
//         "Credit card (automatic)",
//         58.2,
//         2095.2,
//       ],
//     ];

//     const csvContent = [
//       headers.join(","),
//       ...sampleRows.map((row) =>
//         row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
//       ),
//     ].join("\n");

//     const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "sample_customers.csv";
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   const downloadBatchCsv = () => {
//     if (!batchData?.results?.length) return;
//     const headers = [
//       "row",
//       "customer_id",
//       "prediction",
//       "churn_probability",
//       "risk_level",
//       "top_feature",
//       "top_shap",
//     ];
//     const lines = [
//       headers.join(","),
//       ...batchData.results.map((r) =>
//         headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")
//       ),
//     ];
//     const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "churn_predictions.csv";
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   const handleSaveSettings = (e) => {
//     e.preventDefault();
//     const cleaned = apiUrl.trim().replace(/\/+$/, "") || DEFAULT_API;
//     setApiUrl(cleaned);
//     setSettingsSaved(true);
//     checkApi(cleaned);
//     setTimeout(() => setSettingsSaved(false), 2500);
//   };

//   const probPercent = result ? (result.churn_probability * 100).toFixed(1) : "0.0";
//   const isChurn = result?.prediction === "Churn";

//   const getImpactTag = (val) => {
//     const abs = Math.abs(val);
//     if (abs >= 1.0) return "High";
//     if (abs >= 0.4) return "Medium";
//     return "Low";
//   };

//   const maxShapAbs = result?.explanation?.length
//     ? Math.max(...result.explanation.map((x) => Math.abs(x.shap_value)), 0.1)
//     : 0.1;

//   const batchTotal = batchData?.total_customers || 1;
//   const batchHighCount = batchData?.high_risk_count || 0;
//   const batchMedCount =
//     batchData?.results?.filter((r) => r.risk_level === "Medium Risk").length || 0;
//   const batchLowCount =
//     batchData?.results?.filter((r) => r.risk_level === "Low Risk").length || 0;

//   const batchHighPct = batchData ? ((batchHighCount / batchTotal) * 100).toFixed(1) : "0.0";
//   const batchMedPct = batchData ? ((batchMedCount / batchTotal) * 100).toFixed(1) : "0.0";
//   const batchLowPct = batchData ? ((batchLowCount / batchTotal) * 100).toFixed(1) : "0.0";

//   const filteredBatchRows =
//     batchData?.results?.filter((r) => {
//       const matchesRisk = riskFilter === "All" || r.risk_level === riskFilter;
//       const q = batchSearch.trim().toLowerCase();
//       const matchesSearch =
//         !q ||
//         String(r.customer_id).toLowerCase().includes(q) ||
//         String(r.top_feature).toLowerCase().includes(q);
//       return matchesRisk && matchesSearch;
//     }) || [];

//   return (
//     <div className="dashboard-layout">
//       <aside className="sidebar">
//         <div className="sidebar-brand">
//           <div className="shield-logo">
//             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
//               <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
//             </svg>
//           </div>
//           <div>
//             <h2>ChurnShield AI</h2>
//             <span>AI ANALYTICS</span>
//           </div>
//         </div>

//         <nav className="sidebar-nav">
//           {[
//             ["Dashboard", "▦"],
//             ["Customers", "👥"],
//             ["Reports", "📊"],
//             ["Settings", "⚙"],
//             ["Integrations", "🔗"],
//           ].map(([label, icon]) => (
//             <button
//               key={label}
//               type="button"
//               className={`nav-link ${activeNav === label ? "active" : ""}`}
//               onClick={() => setActiveNav(label)}
//             >
//               <span className="nav-icon">{icon}</span>
//               <span>{label}</span>
//             </button>
//           ))}
//         </nav>

//         <div className="sidebar-footer">
//           <span className={`dot ${apiOnline ? "online" : "offline"}`}></span>
//           <span>{apiOnline ? "FastAPI Connected" : "FastAPI Offline"}</span>
//         </div>
//       </aside>

//       <main className="main-area">
//         <header className="top-header">
//           <h1>
//             {activeNav === "Dashboard"
//               ? "Churn Prediction Dashboard"
//               : `ChurnShield AI · ${activeNav}`}
//           </h1>

//           <div className="model-pill-group">
//             <span className="pill-light">Logistic Regression Model</span>
//             <span className="pill-dark">SHAP v1.0</span>
//           </div>
//         </header>

//         <section className="kpi-grid">
//           <div className="kpi-card">
//             <h3>1. Model Logistic Regression</h3>
//             <div className="kpi-metrics">
//               <div>
//                 <p>Model Accuracy</p>
//                 <strong>80.0%</strong>
//               </div>
//               <div>
//                 <p>Classification</p>
//                 <strong>Binary</strong>
//               </div>
//             </div>
//           </div>

//           <div className="kpi-card">
//             <h3>2. Explainability SHAP</h3>
//             <p className="kpi-single">Feature Impact Analyzed</p>
//           </div>

//           <div className="kpi-card">
//             <h3>3. API Status {apiOnline ? "Connected" : "Offline"}</h3>
//             <div className="kpi-status-block">
//               <strong className={apiOnline ? "text-green" : "text-red"}>
//                 {apiOnline ? "Live" : "Disconnected"}
//               </strong>
//               <p>
//                 {apiOnline
//                   ? `Live${latency !== null ? `, ${latency}ms Latency` : ""}`
//                   : "Run uvicorn app:app --reload"}
//               </p>
//             </div>
//           </div>
//         </section>

//         {activeNav === "Dashboard" && (
//           <>
//             <section className="workspace-grid">
//               <div className="card">
//                 <div className="card-header">
//                   <div>
//                     <h2>Customer Information</h2>
//                     <p className="card-subtitle">Customer Details</p>
//                   </div>
//                   <span className="feature-badge">#19 FEATURES</span>
//                 </div>

//                 <div className="preset-bar">
//                   <span>Quick Fill:</span>
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setCustomer(PRESETS.highRisk);
//                       setResult(null);
//                     }}
//                   >
//                     High Risk Sample
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setCustomer(PRESETS.lowRisk);
//                       setResult(null);
//                     }}
//                   >
//                     Low Risk Sample
//                   </button>
//                 </div>

//                 <div className="form-grid">
//                   {FIELDS.map(([name, label, options]) => (
//                     <div className="form-group" key={name}>
//                       <label htmlFor={name}>{label}</label>
//                       {options ? (
//                         <select
//                           id={name}
//                           name={name}
//                           value={customer[name]}
//                           onChange={handleChange}
//                         >
//                           {options.map((opt) => (
//                             <option key={opt} value={opt}>
//                               {name === "SeniorCitizen"
//                                 ? opt === 1
//                                   ? "Yes (1)"
//                                   : "No (0)"
//                                 : opt}
//                             </option>
//                           ))}
//                         </select>
//                       ) : (
//                         <input
//                           id={name}
//                           type="number"
//                           name={name}
//                           value={customer[name]}
//                           onChange={handleChange}
//                           min="0"
//                           step="any"
//                         />
//                       )}
//                     </div>
//                   ))}
//                 </div>

//                 <button
//                   type="button"
//                   className="btn-predict"
//                   onClick={predictChurn}
//                   disabled={loading}
//                 >
//                   {loading ? "Analyzing Customer..." : "Predict Churn"}
//                 </button>

//                 {error && <p className="error-msg">{error}</p>}
//               </div>

//               <div className="card result-card">
//                 <div className="card-header">
//                   <div>
//                     <h2>Prediction Result</h2>
//                     <p className="card-subtitle">Prediction & Analysis</p>
//                   </div>
//                 </div>

//                 {!result ? (
//                   <div className="empty-placeholder">
//                     <div className="placeholder-icon">✦</div>
//                     <h3>Ready to Analyze</h3>
//                     <p>
//                       Enter customer details on the left and click{" "}
//                       <strong>Predict Churn</strong> to view risk score and SHAP feature impacts.
//                     </p>
//                   </div>
//                 ) : (
//                   <>
//                     <div className="risk-hero">
//                       <span className={`risk-status ${isChurn ? "status-danger" : "status-safe"}`}>
//                         {isChurn ? "AT RISK" : "LOW RISK"}
//                       </span>
//                       <span className={`risk-percent ${isChurn ? "status-danger" : "status-safe"}`}>
//                         {probPercent}%
//                       </span>
//                     </div>

//                     <div className="progress-track">
//                       <div
//                         className={`progress-bar ${isChurn ? "bar-danger" : "bar-safe"}`}
//                         style={{ width: `${Math.min(100, result.churn_probability * 100)}%` }}
//                       ></div>
//                     </div>

//                     <p className="risk-caption">
//                       {result.risk_level} ({result.prediction})
//                     </p>

//                     <div className="shap-section">
//                       <h3>SHAP Explanation</h3>
//                       <p className="shap-subtitle">Top Feature Impacts (Visual Bar)</p>

//                       <div className="shap-list">
//                         {result.explanation?.map((item, idx) => {
//                           const increases = item.shap_value > 0;
//                           const barWidth = Math.min(
//                             100,
//                             (Math.abs(item.shap_value) / maxShapAbs) * 100
//                           );

//                           return (
//                             <div className="shap-row-viz" key={idx}>
//                               <div className="shap-row-top">
//                                 <span className="shap-feature">{item.feature}</span>

//                                 <div className="shap-right">
//                                   <span className="shap-level">{getImpactTag(item.shap_value)}</span>
//                                   <span className={`shap-triangle ${increases ? "tri-up" : "tri-down"}`}>
//                                     {increases ? "▲" : "▼"}
//                                   </span>
//                                   <span className="shap-val">
//                                     {increases ? "+" : ""}
//                                     {item.shap_value.toFixed(2)}
//                                   </span>
//                                 </div>
//                               </div>

//                               <div className="shap-bar-track">
//                                 <div
//                                   className={`shap-bar-fill ${increases ? "shap-bar-up" : "shap-bar-down"}`}
//                                   style={{ width: `${barWidth}%` }}
//                                 ></div>
//                               </div>
//                             </div>
//                           );
//                         })}
//                       </div>
//                     </div>
//                   </>
//                 )}
//               </div>
//             </section>

//             <section className="card batch-card">
//               <div className="card-header">
//                 <div>
//                   <h2>Batch CSV Prediction</h2>
//                   <p className="card-subtitle">Score multiple customers at once (highest risk first)</p>
//                 </div>
//                 <span className="feature-badge">BULK MODE</span>
//               </div>

//               <div className="batch-controls">
//                 <input
//                   type="file"
//                   accept=".csv"
//                   onChange={(e) => {
//                     setCsvFile(e.target.files?.[0] || null);
//                     setRiskFilter("All");
//                     setBatchSearch("");
//                   }}
//                 />
//                 <button
//                   type="button"
//                   className="btn-predict batch-btn"
//                   onClick={handleBatchUpload}
//                   disabled={batchLoading}
//                 >
//                   {batchLoading ? "Scoring CSV..." : "Upload & Predict CSV"}
//                 </button>
//                 <button type="button" className="btn-secondary" onClick={downloadSampleCsv}>
//                   Download Sample CSV
//                 </button>
//                 {batchData?.results?.length > 0 && (
//                   <button type="button" className="btn-secondary" onClick={downloadBatchCsv}>
//                     Download Results CSV
//                   </button>
//                 )}
//               </div>

//               {batchError && <p className="error-msg">{batchError}</p>}

//               {batchData && (
//                 <>
//                   <div className="batch-summary">
//                     <span>
//                       Total Scored: <strong>{batchData.total_customers}</strong>
//                     </span>
//                     <span>
//                       High Risk:{" "}
//                       <strong className="text-red">
//                         {batchHighCount} ({batchHighPct}%)
//                       </strong>
//                     </span>
//                     <span>
//                       Medium Risk:{" "}
//                       <strong>
//                         {batchMedCount} ({batchMedPct}%)
//                       </strong>
//                     </span>
//                     <span>
//                       Low Risk:{" "}
//                       <strong className="text-green">
//                         {batchLowCount} ({batchLowPct}%)
//                       </strong>
//                     </span>
//                   </div>

//                   <div
//                     className="risk-dist-bar"
//                     title={`High: ${batchHighPct}%, Medium: ${batchMedPct}%, Low: ${batchLowPct}%`}
//                   >
//                     <div className="seg-high" style={{ width: `${batchHighPct}%` }}></div>
//                     <div className="seg-med" style={{ width: `${batchMedPct}%` }}></div>
//                     <div className="seg-low" style={{ width: `${batchLowPct}%` }}></div>
//                   </div>

//                   <div className="batch-toolbar">
//                     <div className="filter-pills">
//                       {["All", "High Risk", "Medium Risk", "Low Risk"].map((level) => (
//                         <button
//                           key={level}
//                           type="button"
//                           className={`filter-pill ${riskFilter === level ? "active" : ""}`}
//                           onClick={() => setRiskFilter(level)}
//                         >
//                           {level}
//                         </button>
//                       ))}
//                     </div>

//                     <input
//                       type="text"
//                       className="batch-search"
//                       value={batchSearch}
//                       onChange={(e) => setBatchSearch(e.target.value)}
//                       placeholder="Search customer ID or driver..."
//                     />
//                   </div>

//                   <div className="table-wrap">
//                     <table className="batch-table">
//                       <thead>
//                         <tr>
//                           <th>Customer</th>
//                           <th>Prediction</th>
//                           <th>Probability</th>
//                           <th>Risk Level</th>
//                           <th>Top Driver</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {filteredBatchRows.length === 0 ? (
//                           <tr>
//                             <td colSpan="5">No matching customers found for this filter.</td>
//                           </tr>
//                         ) : (
//                           filteredBatchRows.map((r) => (
//                             <tr key={`${r.customer_id}-${r.row}`}>
//                               <td>{r.customer_id}</td>
//                               <td>{r.prediction}</td>
//                               <td>{(r.churn_probability * 100).toFixed(1)}%</td>
//                               <td>{r.risk_level}</td>
//                               <td>{r.top_feature}</td>
//                             </tr>
//                           ))
//                         )}
//                       </tbody>
//                     </table>
//                   </div>
//                 </>
//               )}
//             </section>
//           </>
//         )}

//         {activeNav === "Customers" && (
//           <section className="card">
//             <div className="card-header">
//               <div>
//                 <h2>Sample Customer Profiles</h2>
//                 <p className="card-subtitle">Load a customer profile directly into the predictor</p>
//               </div>
//               <span className="feature-badge">3 PROFILES</span>
//             </div>

//             <div className="subpage-list">
//               {SAMPLE_CUSTOMERS.map((item) => (
//                 <div className="subpage-row" key={item.id}>
//                   <div>
//                     <strong>
//                       {item.id} · {item.label}
//                     </strong>
//                     <p>
//                       {item.segment} · Tenure: {item.tenure} · Monthly: {item.monthly}
//                     </p>
//                   </div>
//                   <button
//                     type="button"
//                     className="btn-secondary"
//                     onClick={() => loadPresetAndOpenDashboard(item.presetKey)}
//                   >
//                     Load in Dashboard →
//                   </button>
//                 </div>
//               ))}
//             </div>
//           </section>
//         )}

//         {activeNav === "Reports" && (
//           <section className="workspace-grid">
//             <div className="card">
//               <div className="card-header">
//                 <div>
//                   <h2>Model Evaluation Summary</h2>
//                   <p className="card-subtitle">Baseline & Risk Thresholds</p>
//                 </div>
//                 <span className="feature-badge">80.0% ACC</span>
//               </div>

//               <div className="subpage-list">
//                 <div className="subpage-row">
//                   <div>
//                     <strong>Algorithm</strong>
//                     <p>Logistic Regression with standard feature scaling</p>
//                   </div>
//                   <span className="tag-pill">Classifier</span>
//                 </div>
//                 <div className="subpage-row">
//                   <div>
//                     <strong>Risk Bands</strong>
//                     <p>Low Risk (&lt; 30%) · Medium Risk (30%–59.9%) · High Risk (≥ 60%)</p>
//                   </div>
//                   <span className="tag-pill">3 Tiers</span>
//                 </div>
//               </div>
//             </div>

//             <div className="card">
//               <div className="card-header">
//                 <div>
//                   <h2>Latest Prediction Snapshot</h2>
//                   <p className="card-subtitle">Most recent run from Dashboard</p>
//                 </div>
//               </div>

//               {!result ? (
//                 <div className="empty-placeholder">
//                   <p>No prediction run yet. Go to Dashboard and click Predict Churn.</p>
//                 </div>
//               ) : (
//                 <div className="subpage-list">
//                   <div className="subpage-row">
//                     <div>
//                       <strong>Prediction & Risk</strong>
//                       <p>
//                         {result.prediction} · {result.risk_level}
//                       </p>
//                     </div>
//                     <strong>{probPercent}%</strong>
//                   </div>
//                   <div className="subpage-row">
//                     <div>
//                       <strong>Top SHAP Driver</strong>
//                       <p>{result.explanation?.[0]?.feature || "N/A"}</p>
//                     </div>
//                     <strong>
//                       {result.explanation?.[0]?.shap_value > 0 ? "+" : ""}
//                       {result.explanation?.[0]?.shap_value?.toFixed(2) ?? "0.00"}
//                     </strong>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </section>
//         )}

//         {activeNav === "Settings" && (
//           <section className="card">
//             <div className="card-header">
//               <div>
//                 <h2>Backend & Connection Settings</h2>
//                 <p className="card-subtitle">Configure FastAPI base endpoint</p>
//               </div>
//             </div>

//             <form className="settings-form" onSubmit={handleSaveSettings}>
//               <div className="form-group">
//                 <label htmlFor="apiUrlInput">FastAPI Base URL</label>
//                 <input
//                   id="apiUrlInput"
//                   type="text"
//                   value={apiUrl}
//                   onChange={(e) => setApiUrl(e.target.value)}
//                   placeholder="http://127.0.0.1:8000"
//                 />
//               </div>

//               <div className="settings-actions">
//                 <button type="submit" className="btn-predict">
//                   Save & Test Connection
//                 </button>
//                 <button
//                   type="button"
//                   className="btn-secondary"
//                   onClick={() => {
//                     setApiUrl(DEFAULT_API);
//                     checkApi(DEFAULT_API);
//                   }}
//                 >
//                   Reset Default
//                 </button>
//               </div>

//               {settingsSaved && (
//                 <p className="success-msg">API settings updated and connection checked.</p>
//               )}
//             </form>
//           </section>
//         )}

//         {activeNav === "Integrations" && (
//           <section className="card">
//             <div className="card-header">
//               <div>
//                 <h2>API & Model Artifacts</h2>
//                 <p className="card-subtitle">Connected services and serialized artifacts</p>
//               </div>
//               <span className="feature-badge">FASTAPI + SHAP</span>
//             </div>

//             <div className="subpage-list">
//               <div className="subpage-row">
//                 <div>
//                   <strong>POST {apiUrl.trim().replace(/\/+$/, "")}/predict</strong>
//                   <p>Accepts 19 customer fields, runs one-hot encoding, scaling, prediction & SHAP</p>
//                 </div>
//                 <span className={`tag-pill ${apiOnline ? "tag-ok" : ""}`}>
//                   {apiOnline ? "Reachable" : "Offline"}
//                 </span>
//               </div>
//               <div className="subpage-row">
//                 <div>
//                   <strong>POST {apiUrl.trim().replace(/\/+$/, "")}/predict-batch</strong>
//                   <p>Scores bulk CSV customer rows and returns sorted churn risks</p>
//                 </div>
//                 <span className={`tag-pill ${apiOnline ? "tag-ok" : ""}`}>
//                   {apiOnline ? "Ready" : "Offline"}
//                 </span>
//               </div>
//               <div className="subpage-row">
//                 <div>
//                   <strong>Model Artifacts</strong>
//                   <p>logistic_model.pkl · logistic_scaler.pkl · feature_columns.pkl</p>
//                 </div>
//                 <span className="tag-pill">Artifacts</span>
//               </div>
//             </div>
//           </section>
//         )}
//       </main>
//     </div>
//   );
// }

// export default App;

import { useEffect, useRef, useState } from "react";

const DASHBOARD_URL = "http://localhost:5173";
const API_URL = "http://127.0.0.1:8000";

const PROFILE_PAYLOADS = {
  "CUST-1042": {
    gender: "Female",
    SeniorCitizen: 0,
    Partner: "No",
    Dependents: "No",
    tenure: 2,
    PhoneService: "Yes",
    MultipleLines: "No",
    InternetService: "Fiber optic",
    OnlineSecurity: "No",
    OnlineBackup: "No",
    DeviceProtection: "No",
    TechSupport: "No",
    StreamingTV: "Yes",
    StreamingMovies: "No",
    Contract: "Month-to-month",
    PaperlessBilling: "Yes",
    PaymentMethod: "Electronic check",
    MonthlyCharges: 95.5,
    TotalCharges: 191,
  },
  "CUST-2089": {
    gender: "Male",
    SeniorCitizen: 0,
    Partner: "Yes",
    Dependents: "Yes",
    tenure: 60,
    PhoneService: "Yes",
    MultipleLines: "Yes",
    InternetService: "DSL",
    OnlineSecurity: "Yes",
    OnlineBackup: "Yes",
    DeviceProtection: "Yes",
    TechSupport: "Yes",
    StreamingTV: "No",
    StreamingMovies: "No",
    Contract: "Two year",
    PaperlessBilling: "No",
    PaymentMethod: "Bank transfer (automatic)",
    MonthlyCharges: 68.0,
    TotalCharges: 4080,
  },
  "CUST-3114": {
    gender: "Female",
    SeniorCitizen: 1,
    Partner: "Yes",
    Dependents: "No",
    tenure: 70,
    PhoneService: "Yes",
    MultipleLines: "Yes",
    InternetService: "DSL",
    OnlineSecurity: "Yes",
    OnlineBackup: "Yes",
    DeviceProtection: "Yes",
    TechSupport: "Yes",
    StreamingTV: "No",
    StreamingMovies: "No",
    Contract: "Two year",
    PaperlessBilling: "Yes",
    PaymentMethod: "Credit card (automatic)",
    MonthlyCharges: 74.5,
    TotalCharges: 5215,
  },
};

const INITIAL_PROFILES = [
  {
    id: "CUST-1042",
    name: "High risk profile",
    summary: "Month to month · Fiber optic · 2 months · $95.50",
    prob: 77.8,
    band: "High Risk",
    colorVar: "var(--warn)",
    isLive: false,
    drivers: [
      ["tenure", 1.12],
      ["InternetService_Fiber optic", 0.64],
      ["Contract_Two year", 0.57],
      ["TechSupport_Yes", 0.31],
      ["PaymentMethod_Electronic check", 0.22],
    ],
  },
  {
    id: "CUST-2089",
    name: "Low risk profile",
    summary: "Two year · DSL · 60 months · $68.00",
    prob: 9.3,
    band: "Low Risk",
    colorVar: "var(--ok)",
    isLive: false,
    drivers: [
      ["tenure", -1.05],
      ["Contract_Two year", -0.78],
      ["TechSupport_Yes", -0.33],
      ["OnlineSecurity_Yes", -0.29],
      ["MonthlyCharges", 0.12],
    ],
  },
  {
    id: "CUST-3114",
    name: "Long term loyal profile",
    summary: "Two year · Full support · 70 months · $74.50",
    prob: 3.6,
    band: "Low Risk",
    colorVar: "var(--ok)",
    isLive: false,
    drivers: [
      ["tenure", -1.31],
      ["Contract_Two year", -0.81],
      ["TotalCharges", -0.52],
      ["TechSupport_Yes", -0.3],
      ["DeviceProtection_Yes", -0.18],
    ],
  },
];

const BATCH_ROWS = [
  ["CUST-1042", "Churn", "77.8%", "High Risk", "tenure"],
  ["CUST-3114", "No Churn", "31.4%", "Medium Risk", "Contract_One year"],
  ["CUST-2089", "No Churn", "9.3%", "Low Risk", "tenure"],
];

const FIELDS = [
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

const FAQ_ITEMS = [
  [
    "Which model does it use?",
    "Logistic regression with standard feature scaling. The dashboard reports an accuracy of 80.0% for this model.",
  ],
  [
    "What does SHAP add?",
    "For each prediction it lists the five features with the biggest impact and whether each one pushes churn up or down, so a score always arrives with reasons.",
  ],
  [
    "Which fields do I need?",
    "Nineteen: gender, senior citizen, partner, dependents, tenure, phone and internet services, add on services, contract, paperless billing, payment method, monthly charges and total charges.",
  ],
  [
    "How does batch scoring handle my file?",
    "It checks that the file is a CSV with all required columns, scores every row, and returns the total, the number of high risk customers and the sorted list.",
  ],
  [
    "Where does my data go?",
    "The dashboard talks to a FastAPI service at an address you set in Settings. By default that is a local server on your own machine.",
  ],
  [
    "Where is the live dashboard?",
    "Use the Try a prediction button at the top of the page. It opens the dashboard in a new tab.",
  ],
];

const LANDING_CSS = `
:root{--s25:2px;--s50:4px;--s75:8px;--s100:12px;--s200:16px;--s300:24px;--s400:32px;--s500:40px;--s600:48px;--s700:64px;--s800:80px;--s900:96px;
--bg:#000000;--c1:#181818;--c2:#1F1F1F;--c3:#272727;--line:#313131;--text:#ffffff;--muted:#a3a3a3;--on:#000000;--accent:#f472b6;--warn:#fb923c;--gold:#facc15;--ok:#34d399;--shadow:none;
color-scheme:dark;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
html{scroll-padding-top:calc(var(--s800) + env(safe-area-inset-top,0px))}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font-family:Manrope,system-ui,sans-serif;font-size:16px;line-height:24px;text-wrap:pretty;overflow-x:hidden}
h1,h2,h3,p{margin:0}h1,h2{text-wrap:balance}
.h1{font-size:60px;line-height:60px;font-weight:600}.h2{font-size:48px;line-height:1;font-weight:600}.h3{font-size:36px;line-height:40px;font-weight:600}.h5{font-size:24px;line-height:32px;font-weight:600}
.t2{font-size:18px;line-height:28px;font-weight:500}.t3{font-size:16px;line-height:24px;font-weight:500}.t4{font-size:14px;line-height:20px;font-weight:500}
.b3{font-size:16px;line-height:24px}.b4{font-size:14px;line-height:20px;font-weight:600}.b6{font-size:14px;line-height:20px}
.btn-md{font-size:16px;line-height:24px;font-weight:600}.btn-sm{font-size:14px;line-height:20px;font-weight:600}
.c3{font-size:12px;line-height:16px;font-weight:600}.c5{font-size:12px;line-height:16px}
.muted{color:var(--muted)}.grad{background:linear-gradient(to right,#FFFFFF,#9B9B9B);-webkit-background-clip:text;background-clip:text;color:transparent}
.wrap{max-width:1120px;margin:0 auto;padding:0 var(--s300)}
.eyebrow{color:var(--accent);letter-spacing:.08em;text-transform:uppercase;display:block;margin-bottom:var(--s100)}
.skip{position:absolute;left:var(--s200);top:-80px;background:var(--accent);color:var(--on);padding:var(--s75) var(--s100);border-radius:8px;z-index:100}.skip:focus{top:var(--s200)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
nav{position:fixed;top:calc(var(--s200) + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:var(--s400);padding:var(--s75) var(--s75) var(--s75) var(--s300);background:rgba(24,24,24,.72);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid var(--line);border-radius:9999px;max-width:calc(100% - var(--s400));white-space:nowrap}
nav .brand{display:flex;align-items:center;gap:var(--s75);color:var(--text);text-decoration:none}
nav .links{display:flex;gap:var(--s300)}nav .links a{color:var(--muted);text-decoration:none;transition:color .3s cubic-bezier(.22,1,.36,1)}nav .links a:hover,nav .links a[aria-current=true]{color:var(--text)}
.btn{display:inline-flex;align-items:center;gap:var(--s75);min-height:44px;padding:var(--s75) var(--s200);border-radius:9999px;border:1px solid transparent;background:var(--accent);color:var(--on);cursor:pointer;font-family:inherit;text-decoration:none;transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .3s cubic-bezier(.22,1,.36,1)}
.btn:hover{opacity:.9;transform:translateY(-2px)}.btn:active{transform:scale(.98)}.btn.sm{min-height:36px;padding:var(--s75) var(--s100)}
.btn.ghost{background:transparent;color:var(--text);border-color:var(--line)}
.btn.ghost:hover{background:var(--c2);opacity:1}
svg.i{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.hero{padding:var(--s900) 0 var(--s700);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--s600);align-items:center;position:relative}
.hero::before{content:"";position:absolute;right:calc(var(--s800) * -1);top:var(--s300);width:440px;height:440px;border-radius:9999px;background:var(--accent);opacity:.1;pointer-events:none}
.hero h1,.hero .sub{max-width:680px}.hero h1{margin-bottom:var(--s200)}.hero .sub{color:var(--muted);margin-bottom:var(--s300)}
.proof{display:flex;gap:var(--s75);align-items:center;margin-top:var(--s300);color:var(--muted)}.proof svg{color:var(--accent)}
.card{background:var(--c1);border:1px solid var(--line);border-radius:16px;padding:var(--s300);box-shadow:var(--shadow)}
.pill{display:inline-block;padding:var(--s25) var(--s100);border-radius:9999px;border:1px solid var(--line)}
.res{display:flex;flex-direction:column;gap:var(--s200)}
.res .top{display:flex;justify-content:space-between;align-items:flex-end;gap:var(--s200)}
.big{font-size:48px;line-height:1;font-weight:600;font-variant-numeric:tabular-nums}
.bar{height:8px;border-radius:9999px;background:var(--c3);overflow:hidden}.bar i{display:block;height:100%;transform-origin:left;border-radius:9999px}
.drv{display:grid;gap:var(--s75)}.drv .r{display:grid;gap:var(--s50)}.drv .rh{display:flex;justify-content:space-between;gap:var(--s100)}
.dt{position:relative;height:6px;background:var(--c3);border-radius:9999px;overflow:hidden}.dt::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--line)}
.dt i{position:absolute;top:0;bottom:0;width:50%}.dt i.p{left:50%;transform-origin:left;background:var(--warn)}.dt i.n{right:50%;transform-origin:right;background:var(--ok)}
section{padding:var(--s800) 0}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--s200)}
.stat .big{color:var(--accent)}
.prog{position:fixed;top:0;left:0;right:0;height:3px;background:var(--accent);transform-origin:left;transform:scaleX(0);z-index:70}
.mq{overflow:hidden;padding:var(--s300) 0;border-block:1px solid var(--line);margin-top:var(--s800);display:grid;gap:var(--s100)}
.mqrow{display:flex;gap:var(--s100);width:max-content}.mqrow span{padding:var(--s75) var(--s200);border:1px solid var(--line);border-radius:9999px;background:var(--c1);color:var(--muted)}
.tag{padding:var(--s900) 0}.tag p{max-width:900px}
.anim .w{color:rgba(255,255,255,.3)}
.story{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:var(--s600)}
.steps .step{min-height:70vh;display:flex;flex-direction:column;justify-content:center;gap:var(--s100);opacity:.4;transition:opacity .3s cubic-bezier(.22,1,.36,1)}
.steps .step.on{opacity:1}.steps .step span{color:var(--accent)}
.stage{position:sticky;top:calc(var(--s800) + var(--s100));height:420px;align-self:start}
.panel{position:absolute;inset:0;padding:var(--s300);display:flex;flex-direction:column;gap:var(--s200);justify-content:center}
.chips{display:flex;flex-wrap:wrap;gap:var(--s75)}.chip{padding:var(--s50) var(--s100);border:1px solid var(--line);border-radius:6px;background:var(--c2)}
.prow{display:grid;grid-template-columns:150px 1fr;gap:var(--s100);align-items:center}
.band{display:flex;height:12px;border-radius:9999px;overflow:hidden;position:relative}.band span{display:block;height:100%}
.mark{position:absolute;top:-6px;width:2px;height:24px;background:var(--text);left:0}
.bands{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s200);margin-top:var(--s500)}
.try{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:var(--s200);margin-top:var(--s500)}
.pick{display:flex;flex-direction:column;gap:var(--s75)}
.pk{text-align:left;width:100%;padding:var(--s200);border-radius:12px;border:1px solid var(--line);background:var(--c1);color:var(--text);cursor:pointer;font-family:inherit;transition:border-color .3s cubic-bezier(.22,1,.36,1),background .3s cubic-bezier(.22,1,.36,1)}
.pk:hover{background:var(--c2)}.pk[aria-pressed=true]{border-color:var(--accent)}
.filters{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--s100);margin:var(--s200) 0}
.filter-group{display:flex;flex-wrap:wrap;gap:var(--s75)}
.fl{min-height:36px;padding:0 var(--s200);border-radius:9999px;border:1px solid var(--line);background:transparent;color:var(--muted);cursor:pointer;font-family:inherit;transition:color .3s cubic-bezier(.22,1,.36,1),border-color .3s cubic-bezier(.22,1,.36,1)}
.fl[aria-pressed=true]{color:var(--text);border-color:var(--accent)}
.sc{overflow-x:auto}table{width:100%;border-collapse:collapse;min-width:520px}th,td{text-align:left;padding:var(--s100) var(--s75);border-bottom:1px solid var(--line)}th{color:var(--muted);font-weight:500}
.feat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--s200);margin-top:var(--s300)}
details{border-bottom:1px solid var(--line);padding:var(--s200) 0}summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:var(--s200)}summary::-webkit-details-marker{display:none}
summary::after{content:"+";color:var(--accent);font-size:24px;line-height:24px;transition:transform .5s cubic-bezier(.22,1,.36,1)}details[open] summary::after{transform:rotate(45deg)}
details p{color:var(--muted);margin-top:var(--s100);max-width:680px}.faq{max-width:760px;margin:var(--s500) auto 0}
.cta{text-align:center}.cta h2{max-width:680px;margin:0 auto var(--s200)}.cta p{max-width:560px;margin:0 auto var(--s300);color:var(--muted)}
footer{border-top:1px solid var(--line);padding:var(--s400) 0;display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--s200);color:var(--muted)}footer span[aria-disabled]{margin-right:var(--s200)}
html[data-accent=teal]{--accent:#2dd4bf}html[data-accent=amber]{--accent:#fbbf24}html[data-accent=blue]{--accent:#8b9cf7}
.pipe{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr) minmax(0,1fr);gap:var(--s700);align-items:center;margin-top:var(--s500)}
.pipe .col{display:flex;flex-direction:column;gap:var(--s200);position:relative;z-index:1}
.pipe svg.flow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.node{display:flex;gap:var(--s100);align-items:flex-start;padding:var(--s200);border:1px solid var(--line);border-radius:12px;background:var(--c1);transition:border-color .3s cubic-bezier(.22,1,.36,1)}
.node.hit{border-color:var(--accent)}
.node .ic{width:36px;height:36px;border-radius:8px;background:var(--c3);display:grid;place-items:center;color:var(--accent);flex:none}
.hub{position:relative;z-index:1;border:1px solid var(--accent);border-radius:16px;background:var(--c2);padding:var(--s400) var(--s300);text-align:center;display:flex;flex-direction:column;gap:var(--s100);align-items:center}
.hub .big{font-size:60px;line-height:60px}
.pal{position:fixed;left:var(--s200);bottom:calc(var(--s200) + env(safe-area-inset-bottom,0px));z-index:60;display:flex;gap:var(--s75);align-items:center;padding:var(--s75) var(--s100);background:rgba(24,24,24,.72);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid var(--line);border-radius:9999px}
.pal button{width:32px;height:32px;border-radius:9999px;border:2px solid transparent;cursor:pointer;padding:0;transition:transform .5s cubic-bezier(.22,1,.36,1)}
.pal button:hover{transform:scale(1.1)}.pal button[aria-pressed=true]{border-color:var(--text)}
@media (max-width:900px){.pipe{grid-template-columns:1fr;gap:var(--s200)}.pipe svg.flow{display:none}.hero,.story,.try,.bands,.feat{grid-template-columns:1fr}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.stage{position:relative;top:0;height:420px;order:-1;margin-bottom:var(--s200)}.steps .step{min-height:auto;padding:var(--s300) 0;opacity:1}}
@media (max-width:640px){nav .links{display:none}nav{gap:var(--s200)}.h1{font-size:36px;line-height:40px}.h2{font-size:30px;line-height:36px}.h3{font-size:24px;line-height:32px}.big{font-size:36px;line-height:40px}.hero{padding-top:var(--s800)}.prow{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}.anim .w{color:var(--text)}}
`;

function PredictionCard({ profile, cardRef, animateKey }) {
  return (
    <div className="card" ref={cardRef} role="img" aria-label="Prediction with probability and top drivers">
      <div className="res" key={animateKey}>
        <div className="top">
          <div>
            <span className="c3 muted">
              {profile.id} · {profile.isLive ? "LIVE FASTAPI" : "ILLUSTRATIVE"}
            </span>
            <div className="big">{profile.prob.toFixed(1)}%</div>
          </div>
          <span className="pill c3" style={{ color: profile.colorVar }}>
            {profile.band}
          </span>
        </div>
        <div className="bar">
          <i
            style={{
              background: profile.colorVar,
              width: `${Math.min(100, Math.max(0, profile.prob))}%`,
              transition: "width 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        </div>
        <div className="drv">
          {profile.drivers.map(([feat, val]) => {
            const pct = Math.min(100, (Math.abs(val) / 1.4) * 100);
            const pos = val > 0;
            return (
              <div className="r" key={feat}>
                <div className="rh b6">
                  <span>{feat}</span>
                  <span className="muted">
                    {pos ? "Increases" : "Decreases"} churn {pos ? "+" : "−"}
                    {Math.abs(val).toFixed(2)}
                  </span>
                </div>
                <div className="dt">
                  <i
                    className={pos ? "p" : "n"}
                    style={{
                      width: `${pct / 2}%`,
                      transition: "width 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const rootRef = useRef(null);
  const heroCardRef = useRef(null);
  const [accent, setAccent] = useState("pink");
  const [profiles, setProfiles] = useState(INITIAL_PROFILES);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [tryAnimKey, setTryAnimKey] = useState(0);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveNote, setLiveNote] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [activeStep, setActiveStep] = useState(0);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    document.title = "ChurnShield AI: predict customer churn and see exactly why";
    document.documentElement.dataset.accent = accent;
  }, [accent]);

  useEffect(() => {
    if (!document.getElementById("manrope-font")) {
      const link = document.createElement("link");
      link.id = "manrope-font";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600&display=swap";
      document.head.appendChild(link);
    }
    if (!document.getElementById("churnshield-landing-css")) {
      const style = document.createElement("style");
      style.id = "churnshield-landing-css";
      style.textContent = LANDING_CSS;
      document.head.appendChild(style);
    }
  }, []);

  useEffect(() => {
    const stepEls = rootRef.current ? [...rootRef.current.querySelectorAll("#steps .step")] : [];
    const observers = stepEls.map((el, idx) => {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveStep(idx);
          });
        },
        { threshold: 0.45 }
      );
      obs.observe(el);
      return obs;
    });

    const secObservers = ["how", "bands", "try", "faq"].map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveSection(id);
          });
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );
      obs.observe(el);
      return obs;
    });

    return () => {
      observers.forEach((o) => o.disconnect());
      secObservers.forEach((o) => o && o.disconnect());
    };
  }, []);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) return;

    let ctx;
    const initGsap = () => {
      const G = window.gsap;
      const ST = window.ScrollTrigger;
      if (!G || !ST || !rootRef.current) return;
      G.registerPlugin(ST);
      ctx = G.context(() => {
        G.to("#prog", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
        });
        if (heroCardRef.current) {
          G.to(heroCardRef.current, {
            yPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
          });
        }
        G.fromTo(
          "#mq1",
          { xPercent: 0 },
          { xPercent: -35, ease: "none", scrollTrigger: { trigger: ".mq", start: "top bottom", end: "bottom top", scrub: 0.6 } }
        );
        G.fromTo(
          "#mq2",
          { xPercent: -35 },
          { xPercent: 0, ease: "none", scrollTrigger: { trigger: ".mq", start: "top bottom", end: "bottom top", scrub: 0.6 } }
        );
      }, rootRef);
    };

    if (window.gsap && window.ScrollTrigger) {
      initGsap();
    } else {
      const s1 = document.createElement("script");
      s1.src = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js";
      const s2 = document.createElement("script");
      s2.src = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js";
      s1.onload = () => {
        document.body.appendChild(s2);
        s2.onload = initGsap;
      };
      document.body.appendChild(s1);
    }

    return () => {
      if (ctx) ctx.revert();
    };
  }, []);

  const scoreLiveProfile = async () => {
    const current = profiles[selectedIdx];
    const payload = PROFILE_PAYLOADS[current.id];
    if (!payload) return;

    setLiveLoading(true);
    setLiveNote("");
    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "API error");

      const probPct = Number((data.churn_probability * 100).toFixed(1));
      const band = data.risk_level || (probPct >= 60 ? "High Risk" : probPct >= 30 ? "Medium Risk" : "Low Risk");
      const colorVar = band === "High Risk" ? "var(--warn)" : band === "Medium Risk" ? "var(--gold)" : "var(--ok)";
      const drivers = Array.isArray(data.explanation) && data.explanation.length > 0
        ? data.explanation.slice(0, 5).map((item) => [item.feature, Number(item.shap_value)])
        : current.drivers;

      setProfiles((prev) =>
        prev.map((p, idx) =>
          idx === selectedIdx ? { ...p, prob: probPct, band, colorVar, drivers, isLive: true } : p
        )
      );
      setTryAnimKey((n) => n + 1);
      setLiveNote(`Live score fetched from ${API_URL}/predict`);
    } catch {
      setLiveNote("FastAPI offline at 127.0.0.1:8000 — showing illustrative profile values.");
    } finally {
      setLiveLoading(false);
    }
  };

  const downloadSampleCsv = () => {
    const headers = [
      "customerID",
      ...FIELDS,
    ];
    const rows = [
      ["CUST-1042", ...FIELDS.map((f) => PROFILE_PAYLOADS["CUST-1042"][f])],
      ["CUST-2089", ...FIELDS.map((f) => PROFILE_PAYLOADS["CUST-2089"][f])],
      ["CUST-3114", ...FIELDS.map((f) => PROFILE_PAYLOADS["CUST-3114"][f])],
    ];
    const csv = [
      headers.join(","),
      ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "churnshield_sample_customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredRows = BATCH_ROWS.filter((r) => riskFilter === "All" || r[3] === riskFilter);
  const reversedFields = [...FIELDS].reverse();
  const activeProfile = profiles[selectedIdx];

  return (
    <div ref={rootRef}>
      <div className="prog" id="prog" aria-hidden="true" />
      <a className="skip btn-sm" href="#main">
        Skip to content
      </a>

      <nav aria-label="Primary">
        <a className="brand t3" href="#top">
          <svg className="i" viewBox="0 0 24 24" style={{ color: "var(--accent)" }} aria-hidden="true">
            <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          ChurnShield AI
        </a>
        <div className="links t4">
          <a href="#how" aria-current={activeSection === "how" ? "true" : undefined}>
            How it works
          </a>
          <a href="#bands" aria-current={activeSection === "bands" ? "true" : undefined}>
            Risk bands
          </a>
          <a href="#try" aria-current={activeSection === "try" ? "true" : undefined}>
            Try it
          </a>
          <a href="#faq" aria-current={activeSection === "faq" ? "true" : undefined}>
            FAQ
          </a>
        </div>
        <a className="btn sm btn-sm" href={DASHBOARD_URL} target="_blank" rel="noopener noreferrer">
          Try a prediction
        </a>
      </nav>

      <main id="main">
        <div className="wrap" id="top">
          <section className="hero">
            <div>
              <span className="eyebrow c3">Customer churn prediction</span>
              <h1 className="h1 grad">Know which customers will churn, and why.</h1>
              <p className="sub b3">
                ChurnShield AI scores each customer with a logistic regression model and explains every score with SHAP, so your team sees the drivers before anyone picks up the phone.
              </p>
              <a className="btn btn-md" href={DASHBOARD_URL} target="_blank" rel="noopener noreferrer">
                Try a prediction
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </a>
              <div className="proof b6">
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12l5 5 9-10" />
                </svg>
                19 customer fields. Top 5 drivers on every score.
              </div>
            </div>
            <PredictionCard profile={INITIAL_PROFILES[0]} cardRef={heroCardRef} animateKey="hero" />
          </section>
        </div>

        <div className="wrap">
          <div className="stats">
            <div className="card stat">
              <div className="big">80.0%</div>
              <p className="b6 muted">Model accuracy shown in the dashboard</p>
            </div>
            <div className="card stat">
              <div className="big">19</div>
              <p className="b6 muted">Customer fields per prediction</p>
            </div>
            <div className="card stat">
              <div className="big">5</div>
              <p className="b6 muted">SHAP drivers returned per score</p>
            </div>
            <div className="card stat">
              <div className="big">3</div>
              <p className="b6 muted">Risk bands: low, medium, high</p>
            </div>
          </div>
        </div>

        <div className="mq" aria-hidden="true">
          <div className="mqrow" id="mq1">
            {[...FIELDS, ...FIELDS].map((f, i) => (
              <span className="b6" key={`m1-${i}`}>
                {f}
              </span>
            ))}
          </div>
          <div className="mqrow" id="mq2">
            {[...reversedFields, ...reversedFields].map((f, i) => (
              <span className="b6" key={`m2-${i}`}>
                {f}
              </span>
            ))}
          </div>
        </div>

        <div className="wrap tag">
          <p className="h2" id="tagline">
            A score alone never saved a customer. Knowing why it moved gives your team the first useful thing to say.
          </p>
        </div>

        <div className="wrap" id="how">
          <section style={{ paddingBottom: 0 }}>
            <span className="eyebrow c3">How a prediction is made</span>
            <h2 className="h3" style={{ maxWidth: 680 }}>
              From nineteen fields to one explained score.
            </h2>
            <div className="story" style={{ marginTop: "var(--s500)" }}>
              <div className="steps" id="steps">
                {[
                  [
                    "01",
                    "Enter the customer",
                    "Tenure, charges, contract, internet service, payment method and the services they use. Nineteen fields in total, filled by hand or loaded from a sample profile.",
                  ],
                  [
                    "02",
                    "Prepare the data",
                    "Categories are one hot encoded, lined up with the exact columns the model was trained on, then scaled. Missing numbers fall back to zero.",
                  ],
                  [
                    "03",
                    "Score with logistic regression",
                    "The model returns a churn probability and a Churn or No Churn call. It is a simple, inspectable model, which is what makes the next step honest.",
                  ],
                  [
                    "04",
                    "Explain with SHAP",
                    "The five features with the largest impact are listed, each marked as increasing or decreasing churn, with a bar sized to its weight.",
                  ],
                  [
                    "05",
                    "Place it in a risk band",
                    "Under 30% is low, 30% to 59.9% is medium and 60% or more is high. Bands make a queue easy to sort and easy to explain.",
                  ],
                ].map(([num, title, desc], idx) => (
                  <div className={`step ${activeStep === idx ? "on" : ""}`} key={num}>
                    <span className="b4">{num}</span>
                    <h3 className="h5">{title}</h3>
                    <p className="b3 muted">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="stage">
                <div className="card" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
                  {activeStep === 0 && (
                    <div className="panel">
                      <span className="c3 muted">INPUT</span>
                      <div className="chips">
                        {FIELDS.map((c) => (
                          <span className="chip c5" key={c}>
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {activeStep === 1 && (
                    <div className="panel">
                      <span className="c3 muted">PREPARE</span>
                      <div className="prow">
                        <span className="b6">One hot encode</span>
                        <div className="bar">
                          <i style={{ background: "var(--accent)", width: "100%" }} />
                        </div>
                      </div>
                      <div className="prow">
                        <span className="b6">Align to training columns</span>
                        <div className="bar">
                          <i style={{ background: "var(--accent)", width: "100%" }} />
                        </div>
                      </div>
                      <div className="prow">
                        <span className="b6">Scale features</span>
                        <div className="bar">
                          <i style={{ background: "var(--accent)", width: "100%" }} />
                        </div>
                      </div>
                    </div>
                  )}
                  {activeStep === 2 && (
                    <div className="panel">
                      <span className="c3 muted">SCORE · ILLUSTRATIVE</span>
                      <div className="big">77.8%</div>
                      <div className="bar">
                        <i style={{ background: "var(--warn)", width: "77.8%" }} />
                      </div>
                      <p className="b6 muted">Churn probability for the high risk sample profile.</p>
                    </div>
                  )}
                  {activeStep === 3 && (
                    <div className="panel">
                      <span className="c3 muted">EXPLAIN · ILLUSTRATIVE</span>
                      <div className="drv">
                        {INITIAL_PROFILES[0].drivers.map(([f, v]) => (
                          <div className="r" key={f}>
                            <div className="rh b6">
                              <span>{f}</span>
                              <span className="muted">+{v.toFixed(2)}</span>
                            </div>
                            <div className="dt">
                              <i className="p" style={{ width: `${(v / 1.4) * 50}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {activeStep === 4 && (
                    <div className="panel">
                      <span className="c3 muted">RISK BAND</span>
                      <div className="band">
                        <span style={{ width: "30%", background: "var(--ok)" }} />
                        <span style={{ width: "30%", background: "var(--gold)" }} />
                        <span style={{ width: "40%", background: "var(--warn)" }} />
                        <i className="mark" style={{ left: "77.8%" }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }} className="c5 muted">
                        <span>0%</span>
                        <span>30%</span>
                        <span>60%</span>
                        <span>100%</span>
                      </div>
                      <p className="t2" style={{ marginTop: "var(--s100)" }}>
                        High Risk
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="wrap">
          <section id="bands" aria-labelledby="bh">
            <span className="eyebrow c3">Risk bands</span>
            <h2 className="h3" id="bh" style={{ maxWidth: 680 }}>
              Three bands that a whole team can read at a glance.
            </h2>
            <div className="bands">
              <article className="card">
                <span className="pill c3" style={{ color: "var(--ok)" }}>
                  Low Risk
                </span>
                <h3 className="h5" style={{ margin: "var(--s200) 0 var(--s75)" }}>
                  Below 30%
                </h3>
                <p className="b6 muted">Behavior and contract look stable. Keep your standard cadence.</p>
              </article>
              <article className="card">
                <span className="pill c3" style={{ color: "var(--gold)" }}>
                  Medium Risk
                </span>
                <h3 className="h5" style={{ margin: "var(--s200) 0 var(--s75)" }}>
                  30% to 59.9%
                </h3>
                <p className="b6 muted">Worth a closer look. The top driver tells you what to check first.</p>
              </article>
              <article className="card">
                <span className="pill c3" style={{ color: "var(--warn)" }}>
                  High Risk
                </span>
                <h3 className="h5" style={{ margin: "var(--s200) 0 var(--s75)" }}>
                  60% or more
                </h3>
                <p className="b6 muted">Review first. Results are sorted with the highest probability at the top.</p>
              </article>
            </div>
          </section>
        </div>

        <div className="wrap">
          <section id="flow" aria-labelledby="flh">
            <span className="eyebrow c3">One request, three answers</span>
            <h2 className="h3" id="flh" style={{ maxWidth: 680 }}>
              Nineteen fields go in. A score, its reasons and a band come out.
            </h2>
            <p className="b3 muted" style={{ maxWidth: 560, marginTop: "var(--s100)" }}>
              Every prediction follows the same path, so every answer can be traced back to the data that produced it.
            </p>
            <div className="pipe" id="pipe">
              <div className="col">
                <div className="node nin">
                  <span className="ic">
                    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 20c1-4 4-6 7-6s6 2 7 6" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="t3">Customer</h3>
                    <p className="c5 muted">Gender, senior citizen, partner, dependents, tenure</p>
                  </div>
                </div>
                <div className="node nin">
                  <span className="ic">
                    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 9a12 12 0 0116 0M7 12.5a8 8 0 0110 0M10 16a4 4 0 014 0" />
                      <circle cx="12" cy="19" r="1" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="t3">Services</h3>
                    <p className="c5 muted">Phone, internet, add ons and streaming</p>
                  </div>
                </div>
                <div className="node nin">
                  <span className="ic">
                    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="3" y="6" width="18" height="12" rx="2" />
                      <path d="M3 10h18" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="t3">Billing</h3>
                    <p className="c5 muted">Contract, paperless billing, payment method, charges</p>
                  </div>
                </div>
              </div>

              <div className="hub" id="hub">
                <span className="c3 muted">LOGISTIC REGRESSION</span>
                <div className="big">19</div>
                <p className="b6 muted">customer fields in, one explained score out</p>
                <span className="c3" style={{ color: "var(--accent)" }}>
                  EXPLAINABLE BY DESIGN
                </span>
              </div>

              <div className="col">
                <div className="node nout">
                  <span className="ic">
                    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 17l5-6 4 3 8-9" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="t3">Churn probability</h3>
                    <p className="c5 muted">With a Churn or No Churn call</p>
                  </div>
                </div>
                <div className="node nout">
                  <span className="ic">
                    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 20V10M12 20V4M19 20v-7" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="t3">Top 5 drivers</h3>
                    <p className="c5 muted">SHAP, increasing or decreasing churn</p>
                  </div>
                </div>
                <div className="node nout">
                  <span className="ic">
                    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 21V4h11l-2 4 2 4H5" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="t3">Risk band</h3>
                    <p className="c5 muted">Low, medium or high</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="wrap">
          <section id="try" aria-labelledby="th">
            <span className="eyebrow c3">Try it</span>
            <h2 className="h3" id="th" style={{ maxWidth: 680 }}>
              Pick a sample customer and read the explanation.
            </h2>
            <p className="b3 muted" style={{ maxWidth: 560, marginTop: "var(--s100)" }}>
              These three profiles come from the dashboard. Score them live via FastAPI or inspect illustrative values.
            </p>
            <div className="try">
              <div className="pick">
                {profiles.map((p, k) => (
                  <button
                    key={p.id}
                    type="button"
                    className="pk"
                    aria-pressed={selectedIdx === k}
                    onClick={() => {
                      setSelectedIdx(k);
                      setTryAnimKey((n) => n + 1);
                      setLiveNote("");
                    }}
                  >
                    <span className="t3" style={{ display: "block" }}>
                      {p.id} · {p.name}
                    </span>
                    <span className="b6 muted">{p.summary}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="btn ghost btn-sm"
                  style={{ marginTop: "var(--s75)", justifyContent: "center" }}
                  onClick={scoreLiveProfile}
                  disabled={liveLoading}
                >
                  {liveLoading ? "Scoring via FastAPI..." : "Score live via FastAPI"}
                </button>
                {liveNote && <p className="c5 muted">{liveNote}</p>}
              </div>
              <PredictionCard profile={activeProfile} animateKey={`try-${tryAnimKey}`} />
            </div>
          </section>
        </div>

        <div className="wrap">
          <section aria-labelledby="bth">
            <span className="eyebrow c3">Batch mode</span>
            <h2 className="h3" id="bth" style={{ maxWidth: 680 }}>
              Score a whole customer list from one CSV.
            </h2>
            <div className="feat">
              <p className="b3 muted">
                Upload a CSV with the 19 required columns, and an optional customerID column. Every row is scored and sorted with the highest risk first. Filter by band, search by customer or driver, then download the results as a CSV.
              </p>
              <p className="b3 muted">
                Not sure about the format? Download the sample CSV right here or from the dashboard and replace the rows with your own customers.
              </p>
            </div>
            <div className="card" style={{ marginTop: "var(--s300)" }}>
              <div className="c3 muted">ILLUSTRATIVE RESULTS</div>
              <div className="filters">
                <div className="filter-group" role="group" aria-label="Filter by risk">
                  {["All", "High Risk", "Medium Risk", "Low Risk"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      className="fl btn-sm"
                      aria-pressed={riskFilter === lvl}
                      onClick={() => setRiskFilter(lvl)}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn ghost sm btn-sm" onClick={downloadSampleCsv}>
                  Download sample CSV
                </button>
              </div>
              <div className="sc">
                <table>
                  <thead>
                    <tr className="b6">
                      <th>Customer</th>
                      <th>Prediction</th>
                      <th>Probability</th>
                      <th>Risk level</th>
                      <th>Top driver</th>
                    </tr>
                  </thead>
                  <tbody className="b6">
                    {filteredRows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, i) => (
                          <td key={i}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>

        <div className="wrap">
          <section id="faq" aria-labelledby="fh">
            <h2 className="h3" id="fh" style={{ textAlign: "center" }}>
              Questions, answered
            </h2>
            <div className="faq">
              {FAQ_ITEMS.map(([q, a]) => (
                <details key={q}>
                  <summary className="t3">{q}</summary>
                  <p className="b3">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <div className="wrap">
          <section className="cta" aria-labelledby="ch">
            <h2 className="h2" id="ch">
              Give every score a reason.
            </h2>
            <p className="b3">Pick a sample customer, read the drivers, then decide what your team does next.</p>
            <a className="btn btn-md" href={DASHBOARD_URL} target="_blank" rel="noopener noreferrer">
              Try a prediction
              <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
            </a>
          </section>
        </div>
      </main>

      <div className="wrap">
        <footer className="b6">
          <span>© ChurnShield AI</span>
          <span>
            <span aria-disabled="true" title="Privacy policy link">
              Privacy policy
            </span>
            <span aria-disabled="true" title="Terms link">
              Terms
            </span>
          </span>
        </footer>
      </div>

      <div className="pal" role="group" aria-label="Try an accent colour">
        {[
          ["pink", "Pink", "#f472b6"],
          ["teal", "Teal", "#2dd4bf"],
          ["amber", "Amber", "#fbbf24"],
          ["blue", "Periwinkle", "#8b9cf7"],
        ].map(([key, label, hex]) => (
          <button
            key={key}
            type="button"
            data-a={key}
            aria-pressed={accent === key}
            aria-label={label}
            style={{ background: hex }}
            onClick={() => setAccent(key)}
          />
        ))}
      </div>
    </div>
  );
}