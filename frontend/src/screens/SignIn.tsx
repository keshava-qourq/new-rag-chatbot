import * as React from "react";
import { useSearchParams } from "react-router-dom";

import { api } from "@/api/client";
import { setSessionToken, ssoLoginUrl } from "@/lib/api";
import { useNavigate } from "@/lib/navigate";

type Status = "idle" | "authenticating" | "error";

// Sign In (US-009): starts the organisation's SSO flow and, once the identity
// provider sends the browser back here with the OIDC callback's query
// parameters, exchanges them for a session (AC-016). Anyone who lands on a
// chat or document page without a session is routed here first by the
// guard in App.tsx (AC-017).
export default function Screen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isCallback = searchParams.has("code") || searchParams.has("state");
  const [status, setStatus] = React.useState<Status>(isCallback ? "authenticating" : "idle");

  React.useEffect(() => {
    if (!isCallback) return undefined;
    let cancelled = false;
    const code = searchParams.get("code") ?? "";
    void (async () => {
      const { data, error } = await api.GET("/auth/callback", {
        params: { query: { code } },
      });
      if (cancelled) return;
      if (error || !data) {
        setStatus("error");
        return;
      }
      setSessionToken(data.token);
      navigate("chat");
    })();
    return () => {
      cancelled = true;
    };
    // Runs once for the callback this screen was loaded with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCallback]);

  const startSignIn = () => {
    window.location.assign(ssoLoginUrl());
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--brand-background,#06142b)] text-white">
      <main className="w-full max-w-[420px] space-y-6 p-10 text-center">
        <h1 className="text-3xl font-bold">Sign in with SSO</h1>
        <p className="text-sm text-white/70">
          Sign in with your organisation's single sign-on to reach the chatbot.
        </p>
        {status === "authenticating" ? (
          <p role="status" className="text-sm font-semibold">
            Finishing sign-in with your organisation...
          </p>
        ) : status === "error" ? (
          <>
            <p role="alert" className="text-sm font-semibold">
              We could not complete sign-in. Try again.
            </p>
            <button
              type="button"
              onClick={startSignIn}
              className="h-11 w-full rounded-full bg-white/10 text-sm font-bold hover:bg-white/20"
            >
              Continue with single sign-on
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={startSignIn}
            className="h-11 w-full rounded-full bg-white/10 text-sm font-bold hover:bg-white/20"
          >
            Continue with single sign-on
          </button>
        )}
      </main>
    </div>
  );
}
