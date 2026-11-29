"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Crown,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

export default function VendorSubscriptionPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const user = session?.user;
  const currentPlan = user?.subscriptionPlan || "free";
  const isPremium = currentPlan === "premium";

  const handleUpgrade = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        "/api/subscriptions/create-checkout-session",
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.url) {
        throw new Error(
          result.message || "Unable to start the subscription process."
        );
      }

      window.location.href = result.url;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fffaf5] dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-red-600 dark:text-red-400" />
      </div>
    );
  }

  if (!user) {
    router.push("/sign-in");
    return null;
  }

  if (user.role !== "vendor") {
    router.push("/");
    return null;
  }

  const plans = [
    {
      name: "Free",
      description: "Everything you need to get started.",
      price: "৳0",
      period: "forever",
      icon: ShieldCheck,
      features: [
        "Up to 3 active menu items",
        "Create and manage menu items",
        "Receive customer orders",
        "Manage order requests",
        "Basic vendor dashboard",
      ],
      current: !isPremium,
    },
    {
      name: "Premium",
      description: "More visibility and unlimited growth.",
      price: "৳2,608.49",
      period: "per month",
      icon: Crown,
      features: [
        "Unlimited active menu items",
        "Everything included in Free",
        "Premium vendor badge",
        "Featured menu placement",
        "Greater visibility to customers",
      ],
      current: isPremium,
      recommended: true,
    },
  ];

  return (
    <main className="min-h-screen bg-[#fffaf5] px-4 py-8 text-[#29201e] dark:bg-[#170908] dark:text-[#faf0e8] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <Sparkles size={16} />
            Vendor Membership
          </div>

          <h1 className="text-3xl font-bold text-[#29201d] dark:text-[#faf0e8]">
            Subscription Plans
          </h1>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Choose the plan that helps your restaurant grow.
          </p>
        </div>

        {/* Current Plan */}
        <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm dark:border-[#482323] dark:bg-[#241311]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                {isPremium ? <Crown size={24} /> : <ShieldCheck size={24} />}
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Your current plan
                </p>
                <h2 className="text-xl font-bold capitalize text-[#29201d] dark:text-[#faf0e8]">
                  {currentPlan} Plan
                </h2>
              </div>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
                isPremium
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                  : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {isPremium ? "Premium Member" : "Free Membership"}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Subscription Plans */}
        <div className="grid gap-6 lg:grid-cols-2">
          {plans.map((plan) => {
            const Icon = plan.icon;

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border bg-white p-7 shadow-sm dark:bg-[#241311] ${
                  plan.recommended
                    ? "border-red-400 ring-2 ring-red-100 dark:border-red-700 dark:ring-red-950"
                    : "border-[#f0e5dc] dark:border-[#482323]"
                }`}
              >
                {plan.recommended && (
                  <span className="absolute -top-3 right-6 rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white">
                    RECOMMENDED
                  </span>
                )}

                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <Icon size={25} />
                </div>

                <h3 className="text-2xl font-bold text-[#29201d] dark:text-[#faf0e8]">
                  {plan.name}
                </h3>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  {plan.description}
                </p>

                <div className="my-6 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-[#29201d] dark:text-[#faf0e8]">
                    {plan.price}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    / {plan.period}
                  </span>
                </div>

                <div className="mb-7 h-px bg-gray-100 dark:bg-[#482323]" />

                <p className="mb-4 text-sm font-semibold text-[#29201d] dark:text-[#faf0e8]">
                  What's included:
                </p>

                <ul className="mb-8 flex-1 space-y-4">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300"
                    >
                      <Check
                        size={18}
                        className="mt-0.5 shrink-0 text-green-600 dark:text-green-400"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                {plan.current ? (
                  <button
                    disabled
                    className="w-full cursor-not-allowed rounded-xl bg-gray-100 px-5 py-3 font-semibold text-gray-500 dark:bg-[#321a17] dark:text-gray-400"
                  >
                    Current Plan
                  </button>
                ) : (
                  <button
                    onClick={handleUpgrade}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" />
                        Redirecting to Checkout...
                      </>
                    ) : (
                      <>
                        <Zap size={18} />
                        Upgrade to Premium
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Payment Information */}
        <div className="rounded-2xl border border-[#f0e5dc] bg-gray-50 p-5 dark:border-[#482323] dark:bg-[#241311]">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
              size={21}
            />
            <div>
              <h3 className="font-semibold text-[#29201d] dark:text-[#faf0e8]">
                Secure payments with Stripe
              </h3>
              <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-400">
                Your subscription payment is processed securely through Stripe.
                Your Premium benefits become active after the payment is
                successfully verified by our server.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}