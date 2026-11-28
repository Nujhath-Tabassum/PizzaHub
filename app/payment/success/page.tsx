"use client";

import Link from "next/link";
import { CheckCircle2, Clock, LayoutDashboard } from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fffaf5] px-4 py-12 dark:bg-gray-950">
      <div className="w-full max-w-lg rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-xl dark:border-gray-800 dark:bg-gray-900 sm:p-10">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400">
          <CheckCircle2 size={44} />
        </div>

        <h1 className="text-3xl font-bold text-[#29201d] dark:text-white">
          Checkout Completed!
        </h1>

        <p className="mt-4 leading-7 text-gray-600 dark:text-gray-400">
          Thank you for choosing PizzaHub Premium. Your payment has been
          submitted successfully.
        </p>

        <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <Clock className="mt-1 shrink-0 text-amber-600 dark:text-amber-400" size={20} />
            <div>
              <h2 className="font-semibold text-amber-800 dark:text-amber-300">
                Verifying your subscription
              </h2>
              <p className="mt-1 text-sm leading-6 text-amber-700 dark:text-amber-400">
                Your Premium benefits will be available once our server
                verifies the payment through Stripe.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/vendor/subscription"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
        >
          <LayoutDashboard size={18} />
          View Subscription
        </Link>

        <Link
          href="/vendor/dashboard"
          className="mt-4 inline-block text-sm font-medium text-gray-500 transition hover:text-red-600 dark:text-gray-400"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}