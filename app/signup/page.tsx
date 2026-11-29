"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();

  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  // Email and password registration
  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);

      const name = (formData.get("name") as string).trim();
      const email = (formData.get("email") as string).trim();
      const password = formData.get("password") as string;
      const businessName = (
        (formData.get("businessName") as string) || ""
      ).trim();

      if (
        password.length < 6 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password)
      ) {
        setError(
          "Password must be at least 6 characters and contain uppercase and lowercase letters."
        );
        return;
      }

      if (role === "vendor" && !businessName) {
        setError("Please enter your business name.");
        return;
      }

      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        role,
        ...(role === "vendor" ? { businessName } : {}),
      });

      if (error) {
        setError(error.message || "Registration failed.");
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

  // Google registration
  const handleGoogleSignup = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",

        additionalData: {
          role,
          ...(role === "vendor"
            ? {
                businessName:
                  (
                    document.querySelector<HTMLInputElement>(
                      'input[name="businessName"]'
                    )?.value || ""
                  ).trim(),
              }
            : {}),
        },
      });

      if (error) {
        setError(error.message || "Google registration failed.");
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google registration failed."
      );
      setGoogleLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-orange-50 px-4 py-10 dark:bg-[#170908]">
      <form
        onSubmit={handleSignup}
        className="w-full max-w-md space-y-5 rounded-2xl border border-transparent bg-white p-8 shadow-lg dark:border-[#482323] dark:bg-[#241311]"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600 dark:text-red-400">
            Join PizzaHub
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Create your account
          </p>
        </div>

        {error && (
          <p className="rounded-lg bg-red-100 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </p>
        )}

        {/* Full Name */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
            Full Name
          </label>

          <input
            name="name"
            required
            className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#593333] dark:bg-[#170908] dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-red-950"
            placeholder="Your name"
          />
        </div>

        {/* Email */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
            Email
          </label>

          <input
            name="email"
            type="email"
            required
            className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#593333] dark:bg-[#170908] dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-red-950"
            placeholder="you@example.com"
          />
        </div>

        {/* Password */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
            Password
          </label>

          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#593333] dark:bg-[#170908] dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-red-950"
            placeholder="Create a password"
          />

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Minimum 6 characters, including uppercase and lowercase letters.
          </p>
        </div>

        {/* Account Type */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
            Account Type
          </label>

          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value as "customer" | "vendor")
            }
            className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-red-500 dark:border-[#593333] dark:bg-[#170908] dark:text-gray-100"
          >
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
          </select>
        </div>

        {/* Business Name */}
        {role === "vendor" && (
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              Business Name
            </label>

            <input
              name="businessName"
              required
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#593333] dark:bg-[#170908] dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-red-950"
              placeholder="Your restaurant name"
            />
          </div>
        )}

        {/* Email Signup */}
        <button
          type="submit"
          disabled={loading || googleLoading}
          className="w-full rounded-lg bg-red-600 p-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200 dark:bg-[#593333]" />

          <span className="text-sm text-gray-400 dark:text-gray-500">
            OR
          </span>

          <div className="h-px flex-1 bg-gray-200 dark:bg-[#593333]" />
        </div>

        {/* Google Signup */}
        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={loading || googleLoading}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white p-3 font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#593333] dark:bg-[#170908] dark:text-gray-200 dark:hover:bg-[#351b18]"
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

          {googleLoading
            ? "Connecting to Google..."
            : "Continue with Google"}
        </button>

        {/* Login Link */}
        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
          Already have an account?{" "}
          <a
            href="/login"
            className="font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            Sign In
          </a>
        </p>
      </form>
    </main>
  );
}