"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();

  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const businessName = formData.get("businessName") as string;

    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Password must be at least 6 characters and contain uppercase and lowercase letters.");
      setLoading(false);
      return;
    }

    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      role,
      ...(role === "vendor" ? { businessName } : {}),
    });

    setLoading(false);

    if (error) {
      setError(error.message || "Registration failed.");
      return;
    }

    router.push("/dashboard");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-orange-50 px-4 py-10">
      <form
        onSubmit={handleSignup}
        className="w-full max-w-md space-y-5 rounded-2xl bg-white p-8 shadow-lg"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600">Join PizzaHub</h1>
          <p className="mt-2 text-gray-500">Create your account</p>
        </div>

        {error && (
          <p className="rounded-lg bg-red-100 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">Full Name</label>
          <input
            name="name"
            required
            className="w-full rounded-lg border p-3"
            placeholder="Your name"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            name="email"
            type="email"
            required
            className="w-full rounded-lg border p-3"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="w-full rounded-lg border p-3"
            placeholder="Create a password"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Account Type</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "customer" | "vendor")}
            className="w-full rounded-lg border p-3"
          >
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
          </select>
        </div>

        {role === "vendor" && (
          <div>
            <label className="mb-1 block text-sm font-medium">
              Business Name
            </label>
            <input
              name="businessName"
              required
              className="w-full rounded-lg border p-3"
              placeholder="Your restaurant name"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-red-600 p-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <a href="/login" className="font-semibold text-red-600">
            Sign In
          </a>
        </p>
      </form>
    </main>
  );
}