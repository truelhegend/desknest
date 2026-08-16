"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle, XCircle } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

function VerifyStatus() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  return (
    <div className="mx-auto max-w-md rounded-2xl border bg-card p-6 sm:p-8 text-center">
      {error ? (
        <>
          <XCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 font-display text-xl font-semibold">Verification failed</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {error === "token-expired"
              ? "This verification link has expired. Please request a new one."
              : "This verification link is invalid."}
          </p>
          <Button asChild className="mt-6">
            <Link href="/register">Create a new account</Link>
          </Button>
        </>
      ) : (
        <>
          <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
          <h2 className="mt-4 font-display text-xl font-semibold">Email verified!</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your email has been verified. Redirecting to login…
          </p>
          <Button asChild className="mt-6">
            <Link href="/login">Sign In</Link>
          </Button>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <>
      <PageHeader
        eyebrow="Email Verification"
        title="Verifying your email"
        description="Please wait while we verify your email address."
      />
      <section className="px-4 pb-20 sm:px-6">
        <Suspense>
          <VerifyStatus />
        </Suspense>
      </section>
    </>
  );
}
