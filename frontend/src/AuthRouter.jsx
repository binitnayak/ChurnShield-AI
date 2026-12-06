import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "./supabaseClient";
import LoginPage from "./LoginPage";
import App from "./App";

function getRoute() {
  const p = window.location.pathname.replace(/\/+$/, "") || "/";
  if (p === "/login") return "login";
  if (p === "/dashboard") return "dashboard";
  return "root";
}

function hasAuthCallbackParams() {
  const { hash, search } = window.location;
  return (
    hash.includes("access_token") ||
    hash.includes("type=recovery") ||
    search.includes("code=")
  );
}

export default function AuthRouter() {
  const [route, setRoute] = useState(getRoute);
  const [session, setSession] = useState(() =>
    isSupabaseConfigured && supabase ? undefined : null
  );

  useEffect(() => {
    const onPopState = () => setRoute(getRoute());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) setSession(data.session ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession ?? null);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const navigate = (path, replace = false) => {
    if (window.location.pathname !== path) {
      if (replace) {
        window.history.replaceState({}, "", path);
      } else {
        window.history.pushState({}, "", path);
      }
    }
    setRoute(getRoute());
  };

  useEffect(() => {
    if (session === undefined) return;

    if (session) {
      if (window.location.pathname !== "/dashboard") {
        window.history.replaceState({}, "", "/dashboard");
      }
    } else if (route === "root" && !hasAuthCallbackParams()) {
      window.location.replace("/landing.html");
    }
  }, [session, route]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    navigate("/login", true);
  };

  if (
    session === undefined ||
    (session === null && route === "root" && !hasAuthCallbackParams())
  ) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#000000",
          color: "#a3a3a3",
          fontFamily: "Manrope, system-ui, sans-serif",
          fontSize: "0.95rem",
        }}
      >
        Loading ChurnShield AI...
      </div>
    );
  }

  if (!session) {
    return <LoginPage onSuccess={() => navigate("/dashboard", true)} />;
  }

  return <App user={session.user} onSignOut={handleSignOut} />;
}
