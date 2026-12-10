"use client";

import React, { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { GraduationCap, Lock, Mail, ArrowLeft } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.code === "RATE_LIMITED" || result.error.includes("RATE_LIMITED")) {
          setError(
            "Too many login attempts. Please wait 15 minutes before trying again."
          );
        } else if (result.code === "DB_NOT_READY") {
          setError(
            "Database tables are not initialized yet. Please run the SQL migration in Neon first."
          );
        } else {
          setError("Invalid email address or password.");
        }
        setLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-obsidian px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-charcoal text-gold shadow-lg">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-wide text-offwhite">
            Brilliant Institute of Professional Studies
          </h1>
          <p className="mt-1 text-sm text-gold-light/80">
            Administration & Content Management Portal
          </p>
        </div>

        <div className="rounded-xl border border-gold/25 bg-charcoal p-6 sm:p-8 shadow-2xl">
          <h2 className="font-serif text-xl font-semibold text-offwhite">
            Administrator Sign In
          </h2>
          <p className="mt-1 text-xs text-offwhite/60">
            Authorized personnel only.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium uppercase tracking-wider text-offwhite/70"
              >
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/70" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@brilliantinstitute.space"
                  className="w-full rounded-lg border border-white/15 bg-obsidian py-2.5 pl-10 pr-4 text-sm text-offwhite placeholder:text-white/30 focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium uppercase tracking-wider text-offwhite/70"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/70" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-white/15 bg-obsidian py-2.5 pl-10 pr-4 text-sm text-offwhite placeholder:text-white/30 focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-lg bg-gold py-2.5 text-sm font-semibold text-obsidian transition hover:bg-gold-light disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-offwhite/65 hover:text-gold transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-obsidian text-offwhite/70">
          Loading sign-in form...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
