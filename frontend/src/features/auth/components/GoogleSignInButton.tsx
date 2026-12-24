import { useEffect, useRef, useState } from "react";

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => void | Promise<void>;
  onError: (message: string) => void;
  disabled?: boolean;
  context?: "signin" | "signup";
}

const GIS_SCRIPT_ID = "google-identity-services-script";
const GIS_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

let gisScriptPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser environment required."));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  if (gisScriptPromise) {
    return gisScriptPromise;
  }

  gisScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(
      GIS_SCRIPT_ID
    ) as HTMLScriptElement | null;

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          gisScriptPromise = null;
          reject(new Error("Failed to load Google Identity Services."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.id = GIS_SCRIPT_ID;
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisScriptPromise = null;
      reject(new Error("Failed to load Google Identity Services."));
    };
    document.head.appendChild(script);
  });

  return gisScriptPromise;
}

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function GoogleSignInButton({
  onCredential,
  onError,
  disabled = false,
  context = "signin",
}: GoogleSignInButtonProps) {
  const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "").trim();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);
  const [sdkState, setSdkState] = useState<"loading" | "ready" | "error">(
    clientId ? "loading" : "error"
  );

  useEffect(() => {
    onCredentialRef.current = onCredential;
    onErrorRef.current = onError;
  }, [onCredential, onError]);

  useEffect(() => {
    if (!clientId) {
      return;
    }

    let cancelled = false;

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled) return;
        const container = containerRef.current;
        const googleId = window.google?.accounts?.id;

        if (!container || !googleId) {
          setSdkState("error");
          onErrorRef.current(
            "Google sign-in could not be initialized. Please refresh and try again."
          );
          return;
        }

        const renderWidth = Math.max(
          220,
          Math.min(400, Math.floor(container.getBoundingClientRect().width))
        );

        googleId.initialize({
          client_id: clientId,
          ux_mode: "popup",
          auto_select: false,
          cancel_on_tap_outside: true,
          context,
          callback: (response) => {
            if (!response.credential) {
              onErrorRef.current(
                "Google did not return an identity token. Please try again."
              );
              return;
            }
            void onCredentialRef.current(response.credential);
          },
        });

        container.innerHTML = "";
        googleId.renderButton(container, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          logo_alignment: "center",
          width: renderWidth,
        });

        setSdkState("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setSdkState("error");
        onErrorRef.current(
          "Could not load Google sign-in. Check your internet connection and try again."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, context]);

  if (!clientId) {
    return (
      <button
        type="button"
        className="google-fallback-btn"
        disabled={disabled}
        onClick={() =>
          onError(
            "Google sign-in is not configured yet. Add VITE_GOOGLE_CLIENT_ID to frontend/.env and GOOGLE_CLIENT_ID to backend/.env."
          )
        }
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>
    );
  }

  return (
    <div
      className={`google-btn-wrapper ${disabled ? "is-disabled" : ""}`}
      aria-busy={sdkState === "loading"}
    >
      <div ref={containerRef} className="google-btn-mount" />
      {sdkState === "loading" && (
        <div className="google-fallback-btn google-fallback-btn--loading">
          <GoogleIcon />
          <span>Loading Google sign-in…</span>
        </div>
      )}
      {sdkState === "error" && (
        <button
          type="button"
          className="google-fallback-btn"
          disabled={disabled}
          onClick={() =>
            onError(
              "Google sign-in is unavailable right now. Please refresh or use email and password."
            )
          }
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>
      )}
    </div>
  );
}
