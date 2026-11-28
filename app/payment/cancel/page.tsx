"use client";

import Link from "next/link";
import { ArrowLeft, CreditCard, XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fffaf5] px-4 py-12 dark:bg-gray-950">
      <div className="w-full max-w-lg rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-xl dark:border-gray-800 dark:bg-gray-900 sm:p-10">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <XCircle size={44} />
        </div>

        <h1 className="text-3xl font-bold text-[#29201d] dark:text-white">
          Payment Cancelled
        </h1>

        <p className="mt-4 leading-7 text-gray-600 dark:text-gray-400">
          Your checkout was cancelled. No new Premium subscription has been
          activated. You can return to your subscription page whenever you&apos;re
          ready.
        </p>

        <div className="mt-7 rounded-xl border border-gray-200 bg-gray-50 p-4 text-left dark:border-gray-800 dark:bg-gray-800/50">
          <div className="flex items-start gap-3">
            <CreditCard className="mt-1 shrink-0 text-gray-500 dark:text-gray-400" size={20} />
            <div>
              <h2 className="font-semibold text-[#29201d] dark:text-white">
                No payment completed
              </h2>
              <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-400">
                Your existing subscription plan remains unchanged.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/vendor/subscription"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
        >
          <ArrowLeft size={18} />
          Return to Subscription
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