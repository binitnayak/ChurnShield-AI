// import { useState, useEffect } from "react";
// import "./App.css";

// function App() {
//   const [customer, setCustomer] = useState({
//     gender: "Female",
//     SeniorCitizen: 0,
//     Partner: "Yes",
//     Dependents: "No",
//     tenure: 12,
//     PhoneService: "Yes",
//     MultipleLines: "No",
//     InternetService: "DSL",
//     OnlineSecurity: "Yes",
//     OnlineBackup: "No",
//     DeviceProtection: "No",
//     TechSupport: "Yes",
//     StreamingTV: "No",
//     StreamingMovies: "No",
//     Contract: "One year",
//     PaperlessBilling: "Yes",
//     PaymentMethod: "Electronic check",
//     MonthlyCharges: 65.5,
//     TotalCharges: 786
//   });

//   const [result, setResult] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [apiOnline, setApiOnline] = useState(false);

//   useEffect(() => {
//     const checkApi = async () => {
//       try {
//         const res = await fetch("http://127.0.0.1:8000/");
//         setApiOnline(res.ok);
//       } catch {
//         setApiOnline(false);
//       }
//     };
//     checkApi();
//   }, []);

//   const handleChange = (e) => {
//     const { name, value } = e.target;

//     setCustomer({
//       ...customer,
//       [name]: [
//         "SeniorCitizen",
//         "tenure",
//         "MonthlyCharges",
//         "TotalCharges"
//       ].includes(name)
//         ? Number(value)
//         : value
//     });
//   };

//   const predictChurn = async () => {
//     setLoading(true);
//     setError("");
//     setResult(null);

//     try {
//       const response = await fetch(
//         "http://127.0.0.1:8000/predict",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json"
//           },
//           body: JSON.stringify(customer)
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           JSON.stringify(data.detail || data)
//         );
//       }

//       setResult(data);
//       setApiOnline(true);
//     } catch (err) {
//       setError(
//         "Backend connection failed. Make sure FastAPI is running."
//       );
//       setApiOnline(false);
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fields = [
//     ["gender", "Gender", ["Female", "Male"]],
//     ["SeniorCitizen", "Senior Citizen", [0, 1]],
//     ["Partner", "Partner", ["Yes", "No"]],
//     ["Dependents", "Dependents", ["Yes", "No"]],
//     ["tenure", "Tenure (Months)", null],
//     ["PhoneService", "Phone Service", ["Yes", "No"]],
//     ["MultipleLines", "Multiple Lines", ["No", "Yes", "No phone service"]],
//     ["InternetService", "Internet Service", ["DSL", "Fiber optic", "No"]],
//     ["OnlineSecurity", "Online Security", ["Yes", "No", "No internet service"]],
//     ["OnlineBackup", "Online Backup", ["Yes", "No", "No internet service"]],
//     ["DeviceProtection", "Device Protection", ["Yes", "No", "No internet service"]],
//     ["TechSupport", "Tech Support", ["Yes", "No", "No internet service"]],
//     ["StreamingTV", "Streaming TV", ["Yes", "No", "No internet service"]],
//     ["StreamingMovies", "Streaming Movies", ["Yes", "No", "No internet service"]],
//     ["Contract", "Contract", ["Month-to-month", "One year", "Two year"]],
//     ["PaperlessBilling", "Paperless Billing", ["Yes", "No"]],
//     ["PaymentMethod", "Payment Method", ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"]],
//     ["MonthlyCharges", "Monthly Charges", null],
//     ["TotalCharges", "Total Charges", null]
//   ];

//   return (
//     <div className="app">
//       <aside className="sidebar">
//         <div className="brand">
//           <div className="brand-icon">C</div>
//           <div>
//             <h2>ChurnShield</h2>
//             <p>AI ANALYTICS</p>
//           </div>
//         </div>

//         <div className="nav-item active">
//           <span>▦</span> Dashboard
//         </div>

//         <div className="sidebar-bottom">
//           <div className="status-dot"></div>
//           Backend API
//           <span className="online">
//             {apiOnline ? "Online" : "Local"}
//           </span>
//         </div>
//       </aside>

//       <main className="main">
//         <header className="header">
//           <div>
//             <p className="eyebrow">CUSTOMER INTELLIGENCE</p>
//             <h1>Churn Prediction Dashboard</h1>
//             <p className="subtitle">
//               Predict customer churn with Machine Learning
//             </p>
//           </div>

//           <div className="model-badge">
//             <span className="status-dot"></span>
//             Logistic Regression Model
//           </div>
//         </header>

//         <section className="stats">
//           <div className="stat-card">
//             <p>Model</p>
//             <h2>Logistic Regression</h2>
//             <span>Classification</span>
//           </div>

//           <div className="stat-card">
//             <p>Explainability</p>
//             <h2>SHAP</h2>
//             <span>Feature importance</span>
//           </div>

//           <div className="stat-card">
//             <p>API Status</p>
//             <h2 className={apiOnline ? "green" : ""}>
//               {apiOnline ? "Connected" : "Offline*"}
//             </h2>
//             <span>
//               {apiOnline
//                 ? "FastAPI backend ready"
//                 : "*Start FastAPI to predict"}
//             </span>
//           </div>
//         </section>

//         <section className="content-grid">
//           <div className="panel">
//             <div className="panel-heading">
//               <div>
//                 <h2>Customer Information</h2>
//                 <p>Enter customer details below</p>
//               </div>
//               <span className="step-label">19 FEATURES</span>
//             </div>

//             <div className="form-grid">
//               {fields.map(([name, label, options]) => (
//                 <div className="field" key={name}>
//                   <label>{label}</label>

//                   {options ? (
//                     <select
//                       name={name}
//                       value={customer[name]}
//                       onChange={handleChange}
//                     >
//                       {options.map((option) => (
//                         <option
//                           key={option}
//                           value={option}
//                         >
//                           {option}
//                         </option>
//                       ))}
//                     </select>
//                   ) : (
//                     <input
//                       type="number"
//                       name={name}
//                       value={customer[name]}
//                       onChange={handleChange}
//                       min="0"
//                       step="any"
//                     />
//                   )}
//                 </div>
//               ))}
//             </div>

//             <button
//               className="predict-button"
//               onClick={predictChurn}
//               disabled={loading}
//             >
//               {loading
//                 ? "Analyzing Customer..."
//                 : "Predict Churn →"}
//             </button>

//             {error && (
//               <p className="error">{error}</p>
//             )}
//           </div>

//           <div className="panel result-panel">
//             <div className="panel-heading">
//               <div>
//                 <h2>Prediction Result</h2>
//                 <p>AI-powered customer analysis</p>
//               </div>
//             </div>

//             {!result ? (
//               <div className="empty-state">
//                 <div className="empty-icon">✦</div>
//                 <h3>Ready to analyze</h3>
//                 <p>
//                   Enter customer information and
//                   click Predict Churn to see the
//                   prediction.
//                 </p>
//               </div>
//             ) : (
//               <>
//                 <div className="prediction-box">
//                   <p>Prediction</p>
//                   <h2
//                     className={
//                       result.prediction === "Churn"
//                         ? "red"
//                         : "green"
//                     }
//                   >
//                     {result.prediction}
//                   </h2>
//                   <span>{result.risk_level}</span>
//                 </div>

//                 <div className="probability">
//                   <div className="probability-heading">
//                     <span>Churn Probability</span>
//                     <strong>
//                       {(
//                         result.churn_probability * 100
//                       ).toFixed(1)}%
//                     </strong>
//                   </div>

//                   <div className="progress">
//                     <div
//                       className="progress-fill"
//                       style={{
//                         width: `${
//                           result.churn_probability * 100
//                         }%`
//                       }}
//                     ></div>
//                   </div>
//                 </div>

//                 <div className="explanation">
//                   <h3>SHAP Explanation</h3>
//                   <p className="explanation-subtitle">
//                     Top features influencing this prediction
//                   </p>

//                   {result.explanation?.map(
//                     (item, index) => (
//                       <div
//                         className="feature-row"
//                         key={index}
//                       >
//                         <div>
//                           <strong>
//                             {item.feature}
//                           </strong>
//                           <p>{item.impact}</p>
//                         </div>

//                         <span
//                           className={
//                             item.shap_value > 0
//                               ? "red"
//                               : "green"
//                           }
//                         >
//                           {item.shap_value > 0
//                             ? "+"
//                             : ""}
//                           {item.shap_value.toFixed(4)}
//                         </span>
//                       </div>
//                     )
//                   )}
//                 </div>
//               </>
//             )}
//           </div>
//         </section>

//         <footer>
//           ChurnShield AI · Machine Learning + FastAPI + SHAP
//         </footer>
//       </main>
//     </div>
//   );
// }

// export default App;

import { useState, useEffect, useCallback } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";
const CURRENCY = "USD"; // the model was trained on USD amounts
const NUMERIC = ["SeniorCitizen", "tenure", "MonthlyCharges", "TotalCharges"];
const INET = ["OnlineSecurity", "OnlineBackup", "DeviceProtection", "TechSupport", "StreamingTV", "StreamingMovies"];
const YN = ["Yes", "No"];

const BASE = {
  gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 12,
  PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL",
  OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "Yes",
  StreamingTV: "No", StreamingMovies: "No", Contract: "One year", PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check", MonthlyCharges: 65.5, TotalCharges: 786,
};
const PRESETS = {
  loyal: { ...BASE, tenure: 60, Contract: "Two year", MonthlyCharges: 70, TotalCharges: 4200 },
  risk: { ...BASE, tenure: 3, Contract: "Month-to-month", InternetService: "Fiber optic", OnlineSecurity: "No", TechSupport: "No", MonthlyCharges: 95, TotalCharges: 285 },
  new: { ...BASE, tenure: 1, Contract: "Month-to-month", MonthlyCharges: 50, TotalCharges: 50 },
};

// [name, type, options, dependency]
const GROUPS = [
  ["customer", [["gender", "seg", ["Female", "Male"]], ["SeniorCitizen", "seg", [0, 1]], ["Partner", "seg", YN], ["Dependents", "seg", YN], ["tenure", "range"]]],
  ["services", [["PhoneService", "seg", YN], ["MultipleLines", "seg", ["No", "Yes"], "phone"], ["InternetService", "select", ["DSL", "Fiber optic", "No"]], ...INET.map((n) => [n, "seg", YN, "inet"])]],
  ["billing", [["Contract", "select", ["Month-to-month", "One year", "Two year"]], ["PaperlessBilling", "seg", YN], ["PaymentMethod", "select", ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"]], ["MonthlyCharges", "money"], ["TotalCharges", "money"]]],
];
const WIDE = ["tenure", "InternetService", "PaymentMethod"];

// Add a language: add one object here. Missing keys fall back to English.
const T = {
  en: {
    name: "English", apiOn: "API connected", apiOff: "API offline", retry: "Retry", checking: "Checking…",
    h1: "Will this customer stay?", intro: "Enter the customer’s details and the model estimates churn risk, with SHAP showing what drove the result.",
    examples: "Try an example:", loyal: "Loyal customer", risk: "At-risk customer", new: "New customer",
    customer: "Customer", services: "Services", billing: "Billing", predict: "Predict churn →", analyzing: "Analyzing customer…",
    errConn: "Backend connection failed. Make sure FastAPI is running.", errPred: "Prediction failed:", prediction: "Prediction",
    probLabel: "churn probability", idle: "Fill in the form and press “Predict churn”, or load an example.", drives: "What drove this",
    lowers: "Lowers risk", raises: "Raises risk", note: "Logistic Regression · SHAP · FastAPI", theme: "Theme", language: "Language", brand: "Brand",
    estimate: "Estimate", needsPhone: "Needs phone service", needsInternet: "Needs internet", months: "months",
    gender: "Gender", SeniorCitizen: "Senior citizen", Partner: "Partner", Dependents: "Dependents", tenure: "Tenure",
    PhoneService: "Phone service", MultipleLines: "Multiple lines", InternetService: "Internet service", OnlineSecurity: "Online security",
    OnlineBackup: "Online backup", DeviceProtection: "Device protection", TechSupport: "Tech support", StreamingTV: "Streaming TV",
    StreamingMovies: "Streaming movies", Contract: "Contract", PaperlessBilling: "Paperless billing", PaymentMethod: "Payment method",
    MonthlyCharges: "Monthly charges", TotalCharges: "Total charges",
  },
  hi: {
    name: "हिन्दी", apiOn: "API जुड़ा है", apiOff: "API बंद है", retry: "फिर कोशिश करें", checking: "जाँच रहे हैं…",
    h1: "क्या यह ग्राहक रुकेगा?", intro: "ग्राहक की जानकारी भरें। मॉडल छोड़ने का जोखिम बताएगा और SHAP दिखाएगा कि नतीजा किन बातों से बना।",
    examples: "उदाहरण आज़माएँ:", loyal: "वफ़ादार ग्राहक", risk: "जोखिम वाला ग्राहक", new: "नया ग्राहक",
    customer: "ग्राहक", services: "सेवाएँ", billing: "बिलिंग", predict: "चर्न का अनुमान लगाएँ →", analyzing: "विश्लेषण हो रहा है…",
    errConn: "बैकएंड से जुड़ नहीं पाए। देखें कि FastAPI चालू है।", errPred: "अनुमान असफल:", prediction: "अनुमान",
    probLabel: "छोड़ने की संभावना", idle: "फ़ॉर्म भरें और “चर्न का अनुमान लगाएँ” दबाएँ, या कोई उदाहरण चुनें।", drives: "नतीजा किससे बना",
    lowers: "जोखिम घटाते हैं", raises: "जोखिम बढ़ाते हैं", note: "लॉजिस्टिक रिग्रेशन · SHAP · FastAPI", theme: "थीम", language: "भाषा", brand: "ब्रांड",
    estimate: "अनुमान", needsPhone: "फ़ोन सेवा ज़रूरी", needsInternet: "इंटरनेट ज़रूरी", months: "महीने",
    "o:Yes": "हाँ", "o:No": "नहीं", "o:Female": "महिला", "o:Male": "पुरुष",
  },
  ar: {
    name: "العربية", dir: "rtl", apiOn: "الخادم متصل", apiOff: "الخادم غير متصل", retry: "إعادة المحاولة", checking: "جارٍ التحقق…",
    h1: "هل سيبقى هذا العميل؟", intro: "أدخل بيانات العميل ليقدّر النموذج احتمال المغادرة، ويوضح SHAP العوامل المؤثرة في النتيجة.",
    examples: "جرّب مثالًا:", loyal: "عميل وفيّ", risk: "عميل معرّض للمغادرة", new: "عميل جديد",
    customer: "العميل", services: "الخدمات", billing: "الفوترة", predict: "توقّع المغادرة", analyzing: "جارٍ التحليل…",
    errConn: "تعذّر الاتصال بالخادم. تأكد من تشغيل FastAPI.", errPred: "فشل التوقع:", prediction: "التوقع",
    probLabel: "احتمال المغادرة", idle: "املأ النموذج ثم اضغط «توقّع المغادرة» أو حمّل مثالًا.", drives: "ما الذي أثّر في النتيجة",
    lowers: "يخفض الخطر", raises: "يرفع الخطر", note: "الانحدار اللوجستي · SHAP · FastAPI", theme: "المظهر", language: "اللغة", brand: "العلامة",
    estimate: "تقدير", needsPhone: "يتطلب خدمة الهاتف", needsInternet: "يتطلب الإنترنت", months: "شهرًا",
    "o:Yes": "نعم", "o:No": "لا", "o:Female": "أنثى", "o:Male": "ذكر",
  },
};
const BRANDS = ["default", "blue"];

function App() {
  const [customer, setCustomer] = useState(BASE);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiOnline, setApiOnline] = useState(false);
  const [checking, setChecking] = useState(false);
  const [locale, setLocale] = useState("en");
  const [brand, setBrand] = useState("default");
  const [dark, setDark] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false);

  const t = (k) => T[locale][k] ?? T.en[k] ?? k;
  const tv = (v) => T[locale][`o:${v}`] ?? v; // option labels; backend values stay in English

  useEffect(() => {
    const r = document.documentElement;
    r.lang = locale; r.dir = T[locale].dir || "ltr";
    r.dataset.theme = dark ? "dark" : "light";
    if (brand === "default") delete r.dataset.brand; else r.dataset.brand = brand;
  }, [locale, dark, brand]);

  const checkApi = useCallback(async () => {
    setChecking(true);
    try { setApiOnline((await fetch(`${API}/`)).ok); } catch { setApiOnline(false); } finally { setChecking(false); }
  }, []);
  useEffect(() => { checkApi(); }, [checkApi]);

  const nf = (o) => new Intl.NumberFormat(locale, o);
  const pct = nf({ style: "percent", maximumFractionDigits: 1 });
  const shapFmt = nf({ signDisplay: "exceptZero", minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const sym = nf({ style: "currency", currency: CURRENCY }).formatToParts(0).find((p) => p.type === "currency")?.value;

  const setField = (name, raw) =>
    setCustomer((prev) => {
      const next = { ...prev, [name]: NUMERIC.includes(name) ? Number(raw) : raw };
      if (name === "PhoneService") next.MultipleLines = raw === "No" ? "No phone service" : prev.MultipleLines === "No phone service" ? "No" : prev.MultipleLines;
      if (name === "InternetService")
        INET.forEach((f) => { next[f] = raw === "No" ? "No internet service" : prev[f] === "No internet service" ? "No" : prev[f]; });
      return next;
    });

  const predictChurn = async () => {
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch(`${API}/predict`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(customer) });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data.detail || data));
      setResult(data); setApiOnline(true);
    } catch (err) {
      const net = err instanceof TypeError;
      setError(net ? t("errConn") : `${t("errPred")} ${err.message}`);
      if (net) setApiOnline(false);
    } finally { setLoading(false); }
  };

  const noPhone = customer.PhoneService === "No";
  const noInet = customer.InternetService === "No";
  const prob = result?.churn_probability ?? 0;
  const tone = !result ? "" : prob < 0.35 ? "tone-low" : prob < 0.65 ? "tone-mid" : "tone-high";
  const maxShap = Math.max(0.0001, ...(result?.explanation ?? []).map((e) => Math.abs(e.shap_value)));
  const LEN = Math.PI * 90;

  const renderField = ([name, type, opts, dep]) => {
    const locked = (dep === "phone" && noPhone) || (dep === "inet" && noInet);
    const note = locked ? t(dep === "phone" ? "needsPhone" : "needsInternet") : null;
    const value = locked ? "No" : customer[name];
    const wide = WIDE.includes(name) ? " span-2" : "";
    if (type === "seg")
      return (
        <div className="field" key={name}>
          <span className="field-label">{t(name)}</span>
          <div className={`seg${locked ? " is-locked" : ""}`} role="group" aria-label={t(name)}>
            {opts.map((o) => (
              <button type="button" key={o} className={value === o ? "on" : ""} aria-pressed={value === o} disabled={locked} onClick={() => setField(name, o)}>
                {name === "SeniorCitizen" ? tv(o ? "Yes" : "No") : tv(o)}
              </button>
            ))}
          </div>
          {note && <span className="field-note">{note}</span>}
        </div>
      );
    if (type === "select")
      return (
        <div className={`field${wide}`} key={name}>
          <label className="field-label" htmlFor={name}>{t(name)}</label>
          <select id={name} value={value} onChange={(e) => setField(name, e.target.value)}>{opts.map((o) => <option key={o} value={o}>{o}</option>)}</select>
        </div>
      );
    if (type === "range")
      return (
        <div className={`field${wide}`} key={name}>
          <label className="field-label" htmlFor={name}>{t(name)} <b>{nf({}).format(value)} {t("months")}</b></label>
          <input id={name} type="range" className="range" min="0" max="72" value={value} style={{ "--fill": `${(value / 72) * 100}%` }} onChange={(e) => setField(name, e.target.value)} />
          <div className="range-scale"><span>{nf({}).format(0)}</span><span>{nf({}).format(36)}</span><span>{nf({}).format(72)}</span></div>
        </div>
      );
    return (
      <div className="field" key={name}>
        <label className="field-label" htmlFor={name}>{t(name)}</label>
        <div className="num">
          <span className="num-affix">{sym}</span>
          <input id={name} type="number" min="0" step="any" inputMode="decimal" value={value} onChange={(e) => setField(name, e.target.value)} />
          {name === "TotalCharges" && (
            <button type="button" className="mini" onClick={() => setField(name, +(customer.tenure * customer.MonthlyCharges).toFixed(2))}>{t("estimate")}</button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /></svg>
          Churn<span>Shield</span>
        </div>
        <div className="tools">
          <select aria-label={t("language")} value={locale} onChange={(e) => setLocale(e.target.value)}>
            {Object.entries(T).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
          </select>
          <select aria-label={t("brand")} value={brand} onChange={(e) => setBrand(e.target.value)}>
            {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>{t("theme")}</button>
          <div className={`api${apiOnline ? " ok" : ""}`} role="status">
            <i />{t(apiOnline ? "apiOn" : "apiOff")}
            {!apiOnline && <button type="button" onClick={checkApi} disabled={checking}>{t(checking ? "checking" : "retry")}</button>}
          </div>
        </div>
      </header>

      <section className="intro"><h1>{t("h1")}</h1><p>{t("intro")}</p></section>

      <div className="layout">
        <div className="form-panel">
          <div className="presets">
            <span>{t("examples")}</span>
            {Object.keys(PRESETS).map((k) => <button type="button" key={k} onClick={() => { setCustomer(PRESETS[k]); setResult(null); }}>{t(k)}</button>)}
          </div>
          {GROUPS.map(([g, fields]) => (
            <fieldset className="group" key={g}><legend>{t(g)}</legend><div className="group-grid">{fields.map(renderField)}</div></fieldset>
          ))}
          <div className="submit-row">
            <button type="button" className="predict" onClick={predictChurn} disabled={loading}>{t(loading ? "analyzing" : "predict")}</button>
            {error && <p className="error" role="alert">{error}</p>}
          </div>
        </div>

        <aside className={`result ${tone}`} aria-live="polite">
          <h2>{t("prediction")}</h2>
          <div className="gauge" dir="ltr">
            <svg viewBox="0 0 220 120" role="img" aria-label={result ? `${t("probLabel")}: ${pct.format(prob)}` : t("probLabel")}>
              <path className="gauge-track" d="M20 110 A90 90 0 0 1 200 110" />
              <path className="gauge-fill" d="M20 110 A90 90 0 0 1 200 110" strokeDasharray={LEN} strokeDashoffset={LEN * (1 - prob)} />
            </svg>
            <div className="gauge-read"><strong>{result ? pct.format(prob) : "–"}</strong><span>{t("probLabel")}</span></div>
          </div>
          {!result ? (
            <div className="idle"><p>{t("idle")}</p></div>
          ) : (
            <>
              <div className="verdict"><strong>{result.prediction}</strong><span>{result.risk_level}</span></div>
              <div className="why">
                <h3>{t("drives")}</h3>
                <div className="why-axis"><span>{t("lowers")}</span><span>{t("raises")}</span></div>
                <ul>
                  {result.explanation?.map((item, i) => {
                    const up = item.shap_value > 0;
                    return (
                      <li key={i}>
                        <div className="why-head"><strong>{item.feature}</strong><span className={up ? "up" : "down"}>{shapFmt.format(item.shap_value)}</span></div>
                        <div className="why-bar"><i className={up ? "up" : "down"} style={{ width: `${(Math.abs(item.shap_value) / maxShap) * 50}%`, [up ? "insetInlineStart" : "insetInlineEnd"]: "50%" }} /></div>
                        <p>{item.impact}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </>
          )}
          <p className="model-note">{t("note")}</p>
        </aside>
      </div>
    </div>
  );
}

export default App;