"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);

      const { error } = await authClient.signIn.email({
        email: formData.get("email") as string,
        password: formData.get("password") as string,
      });

      if (error) {
        setError(error.message || "Login failed.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

 const handleGoogleLogin = async () => {
  setError("");
  setGoogleLoading(true);

  try {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
      errorCallbackURL: "/signup?google=1",
    });

    if (error) {
      setError(error.message || "Google Sign-In failed.");
      setGoogleLoading(false);
    }
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Google Sign-In failed."
    );
    setGoogleLoading(false);
  }
};

  return (
    <main className="flex min-h-screen items-center justify-center bg-orange-50 px-4 py-10 transition-colors dark:bg-[#170908]">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-2xl bg-white p-8 shadow-lg transition-colors dark:bg-[#231412]"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600">
            Welcome Back
          </h1>

          <p className="mt-2 text-gray-500 dark:text-[#c4b5ae]">
            Sign in to PizzaHub
          </p>
        </div>

        {error && (
          <p className="rounded-lg bg-red-100 p-3 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-[#e8d9d1]">
            Email
          </label>

          <input
            name="email"
            type="email"
            required
            className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#55332e] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-[#8e7b74] dark:focus:ring-red-950"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-[#e8d9d1]">
            Password
          </label>

          <input
            name="password"
            type="password"
            required
            className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#55332e] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-[#8e7b74] dark:focus:ring-red-950"
            placeholder="Your password"
          />
        </div>

        <button
          type="submit"
          disabled={loading || googleLoading}
          className="w-full rounded-lg bg-red-600 p-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200 dark:bg-[#55332e]" />

          <span className="text-sm text-gray-400 dark:text-[#a99890]">
            OR
          </span>

          <div className="h-px flex-1 bg-gray-200 dark:bg-[#55332e]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || googleLoading}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white p-3 font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#55332e] dark:bg-[#1e100e] dark:text-[#faf0e8] dark:hover:bg-[#32201c]"
        >
          <svg
            viewBox="0 0 48 48"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.26 5.64c4.24-3.91 7.51-9.67 7.51-17.29Z"
            />
            <path
              fill="#FBBC05"
              d="M10.54 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.86.92 7.51 2.56 10.78l7.98-6.19Z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.47 0 11.9-2.13 15.86-5.81l-7.26-5.64c-2.01 1.35-4.58 2.15-8.6 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"
            />
          </svg>

          {googleLoading ? "Connecting to Google..." : "Continue with Google"}
        </button>

        <p className="text-center text-sm text-gray-600 dark:text-[#c4b5ae]">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-red-600 hover:text-red-700 dark:text-[#ed7772]"
          >
            Create Account
          </Link>
        </p>
      </form>
    </main>
  );
}