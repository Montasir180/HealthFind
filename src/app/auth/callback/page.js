"use client";

import { Suspense, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/dashboard";

// Friendly messages for the OAuth error codes Better Auth appends to the URL.
const ERROR_MESSAGES = {
  access_denied: "Google sign-in was cancelled.",
  account_not_linked:
    "This Google account is not linked to a HealthFind account yet. Sign in with your email and password first, then link Google.",
  email_does_not_match:
    "The Google account email does not match this HealthFind account.",
  state_not_found: "Your sign-in session expired. Please try again.",
  no_code: "Google did not complete the sign-in. Please try again.",
  provider_not_found: "Google sign-in is not available right now.",
  signup_disabled: "Google sign-up is not available right now.",
  internal_server_error: "Something went wrong completing your sign-in.",
};

function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const started = useRef(false);

  useEffect(() => {
    // React 18/19 strict mode may run effects twice; only resolve once.
    if (started.current) return undefined;
    started.current = true;

    let cancelled = false;

    async function completeSignIn() {
      const errorCode = searchParams.get("error");
      const from =
        searchParams.get("from") === "sign-up" ? "/sign-up" : "/sign-in";

      // OAuth failed (cancelled, denied, expired state, ...).
      if (errorCode) {
        toast.error(
          ERROR_MESSAGES[errorCode] || "Google sign-in failed. Please try again."
        );
        router.replace(from);
        return;
      }

      try {
        const { data: session, error } = await authClient.getSession();

        if (cancelled) return;

        if (error || !session) {
          toast.error("We could not confirm your session. Please sign in again.");
          router.replace("/sign-in");
          return;
        }

        const user = session.user;

        // Only internal patient routes are safe to resume into.
        const redirectParam = searchParams.get("redirect");
        const safeRedirect =
          redirectParam &&
          redirectParam.startsWith("/doctors/") &&
          !redirectParam.startsWith("//")
            ? redirectParam
            : null;

        // Unapproved doctors/clinics must land on the review page.
        if (user.role === "operator" && user.operatorStatus !== "approved") {
          router.replace("/registration-pending");
          router.refresh();
          return;
        }

        router.replace(
          safeRedirect && user.role === "patient"
            ? safeRedirect
            : getDashboardPath(user.role)
        );
        router.refresh();
      } catch (err) {
        console.error("Auth callback error:", err);
        if (!cancelled) {
          toast.error("Something went wrong completing your sign-in.");
          router.replace("/sign-in");
        }
      }
    }

    completeSignIn();

    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#F8FAFC] px-4 text-center">
      <div className="relative h-14 w-14">
        <Image
          src="/Glossy Blue Interlocking Cross Logo.png"
          alt=""
          fill
          sizes="56px"
          className="object-contain"
        />
      </div>

      <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
        <LoaderCircle size={16} className="animate-spin text-[#2563EB]" />
        Completing your sign-in...
      </p>

      <Link
        href="/sign-in"
        className="text-xs font-semibold text-blue-600 hover:text-blue-700"
      >
        Return to sign in
      </Link>
    </main>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
          <p className="text-sm text-slate-400">Completing sign in...</p>
        </main>
      }
    >
      <AuthCallback />
    </Suspense>
  );
}
