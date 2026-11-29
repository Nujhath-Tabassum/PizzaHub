"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, Home } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#fffaf5] px-6 text-center dark:bg-[#170908]">
      <AlertCircle size={64} className="text-[#a51d26] dark:text-red-400" />

      <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-[#faf0e8]">
        Something Went Wrong
      </h1>

      <p className="mt-3 max-w-md text-gray-600 dark:text-gray-400">
        We&apos;re sorry, but something unexpected happened. Please try again.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          onClick={() => reset()}
          className="flex items-center gap-2 rounded-lg bg-[#a51d26] px-6 py-3 font-medium text-white transition hover:bg-[#861820]"
        >
          <RefreshCw size={18} />
          Try Again
        </button>

        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-100 dark:border-[#482323] dark:text-gray-300 dark:hover:bg-[#241311]"
        >
          <Home size={18} />
          Go Home
        </Link>
      </div>
    </div>
  );
}