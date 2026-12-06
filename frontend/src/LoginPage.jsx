import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "./supabaseClient";
import "./LoginPage.css";

export default function LoginPage({ onSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "signup" | "reset"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.title =
      mode === "signup"
        ? "Create Account · ChurnShield AI"
        : mode === "reset"
          ? "Reset Password · ChurnShield AI"
          : "Sign In · ChurnShield AI";

    if (!document.getElementById("manrope-font")) {
      const link = document.createElement("link");
      link.id = "manrope-font";
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600&display=swap";
      document.head.appendChild(link);
    }
  }, [mode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setError(
        "Supabase configuration is missing. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY."
      );
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "reset") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          cleanEmail,
          {
            redirectTo: `${window.location.origin}/login`,
          }
        );
        if (resetError) throw resetError;
        setMessage(
          "Password reset instructions have been sent to your email."
        );
        return;
      }

      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }

      if (mode === "login") {
        const { data, error: signInError } =
          await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });
        if (signInError) throw signInError;
        if (data.session && onSuccess) {
          onSuccess(data.session);
        }
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: fullName.trim() ? { full_name: fullName.trim() } : undefined,
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });
        if (signUpError) throw signUpError;

        if (data.session && onSuccess) {
          onSuccess(data.session);
        } else {
          setMessage(
            "Account created! Please check your email inbox to confirm your account, then sign in."
          );
          setMode("login");
          setPassword("");
        }
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <header className="auth-topbar">
        <a className="auth-brand" href="/landing.html">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          <span>ChurnShield AI</span>
        </a>

        <a className="auth-back-link" href="/landing.html">
          ← Back to Landing
        </a>
      </header>

      <main className="auth-center">
        <section className="auth-card" aria-labelledby="auth-heading">
          <span className="auth-eyebrow">Predictor Access</span>
          <h1 id="auth-heading">
            {mode === "signup"
              ? "Create your account"
              : mode === "reset"
                ? "Reset password"
                : "Sign in to ChurnShield"}
          </h1>
          <p className="auth-subtitle">
            {mode === "signup"
              ? "Create an account to access the live Churn Prediction & SHAP Dashboard."
              : mode === "reset"
                ? "Enter your email and we will send you a password reset link."
                : "Log in to open the live Churn Prediction & Batch CSV Dashboard."}
          </p>

          {mode !== "reset" && (
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`auth-tab ${mode === "login" ? "active" : ""}`}
                onClick={() => switchMode("login")}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                className={`auth-tab ${mode === "signup" ? "active" : ""}`}
                onClick={() => switchMode("signup")}
              >
                Sign Up
              </button>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div className="auth-field">
                <label htmlFor="auth-name">Full Name (optional)</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Binit Nayak"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {mode !== "reset" && (
              <div className="auth-field">
                <div className="auth-field-header">
                  <label htmlFor="auth-password">Password</label>
                  {mode === "login" && (
                    <button
                      type="button"
                      className="auth-forgot-btn"
                      onClick={() => switchMode("reset")}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}

            {error && (
              <div className="auth-alert error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="auth-alert success" role="status">
                {message}
              </div>
            )}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : mode === "signup"
                  ? "Create Account & Continue"
                  : mode === "reset"
                    ? "Send Reset Link"
                    : "Sign In to Predictor →"}
            </button>

            {mode === "reset" && (
              <button
                type="button"
                className="auth-forgot-btn"
                style={{ alignSelf: "center", marginTop: 4 }}
                onClick={() => switchMode("login")}
              >
                ← Back to Sign In
              </button>
            )}
          </form>
        </section>
      </main>

      <footer className="auth-footer-note">
        Protected by Supabase Auth · ChurnShield AI
      </footer>
    </div>
  );
}
