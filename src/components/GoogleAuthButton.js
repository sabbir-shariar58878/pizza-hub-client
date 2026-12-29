"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/utils";

const GSI_SCRIPT_ID = "pizzahub-google-gsi-script";

let gsiScriptPromise = null;
let gsiInitializedFor = null;
let gsiCredentialHandler = null;

function loadGoogleIdentityScript() {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const fail = (message) => {
      gsiScriptPromise = null;
      reject(new Error(message));
    };

    const handleLoad = () => {
      if (window.google?.accounts?.id) resolve();
      else fail("Google Identity Services did not initialize.");
    };

    let script = document.getElementById(GSI_SCRIPT_ID);
    if (script) {
      if (script.dataset.loaded === "true") {
        handleLoad();
        return;
      }
      script.addEventListener("load", handleLoad, { once: true });
      script.addEventListener(
        "error",
        () => {
          script.remove();
          fail("Failed to load Google Identity Services.");
        },
        { once: true }
      );
      return;
    }

    script = document.createElement("script");
    script.id = GSI_SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        handleLoad();
      },
      { once: true }
    );
    script.addEventListener(
      "error",
      () => {
        script.remove();
        fail("Failed to load Google Identity Services.");
      },
      { once: true }
    );
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

export default function GoogleAuthButton({ onSuccess }) {
  const { loginWithGoogle } = useAuth();
  const containerRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const loginWithGoogleRef = useRef(loginWithGoogle);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
  const configured = Boolean(clientId) && !clientId.startsWith("pending");

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    loginWithGoogleRef.current = loginWithGoogle;
  });

  useEffect(() => {
    if (!configured || !clientId) return;
    let cancelled = false;

    const handleCredential = async (response) => {
      try {
        const user = await loginWithGoogleRef.current(response.credential);
        toast.success(`Welcome, ${user.name}!`);
        if (onSuccessRef.current) onSuccessRef.current(user);
        else window.location.href = dashboardPath(user.role);
      } catch (err) {
        toast.error(err.message || "Google sign-in failed.");
      }
    };
    gsiCredentialHandler = handleCredential;

    const init = () => {
      if (cancelled) return;
      const google = window.google?.accounts?.id;
      if (!google || !containerRef.current) return;

      if (gsiInitializedFor !== clientId) {
        google.initialize({
          client_id: clientId,
          callback: (response) => {
            if (gsiCredentialHandler) gsiCredentialHandler(response);
          },
        });
        gsiInitializedFor = clientId;
      }

      containerRef.current.innerHTML = "";
      google.renderButton(containerRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "continue_with",
      });
    };

    loadGoogleIdentityScript()
      .then(() => init())
      .catch((err) => {
        if (!cancelled) {
          toast.error(err.message || "Failed to load Google sign-in.");
        }
      });

    return () => {
      cancelled = true;
      if (gsiCredentialHandler === handleCredential) {
        gsiCredentialHandler = null;
      }
    };
  }, [configured, clientId]);

  if (!configured) {
    return (
      <button
        type="button"
        onClick={() =>
          toast.info(
            "Google sign-in is not configured yet. Add NEXT_PUBLIC_GOOGLE_CLIENT_ID after deployment."
          )
        }
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-white text-sm font-semibold text-zinc-700 transition-colors hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.1A6.6 6.6 0 0 1 5.49 12c0-.73.13-1.44.35-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
          />
        </svg>
        Continue with Google
      </button>
    );
  }

  return <div ref={containerRef} className="flex w-full justify-center" />;
}
