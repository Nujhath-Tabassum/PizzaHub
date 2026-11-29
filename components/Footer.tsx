"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-gray-200 bg-gray-100 text-gray-700 dark:border-white/10 dark:bg-[#171313] dark:text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            🍕 PizzaHub
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-gray-600 dark:text-gray-400">
            Discover delicious pizzas, explore local restaurants, and enjoy
            convenient food ordering with PizzaHub.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">
            Quick Links
          </h3>
          <div className="flex flex-col gap-3 text-sm">
            <Link href="/" className="transition-colors hover:text-red-600 dark:hover:text-red-400">
              Home
            </Link>
            <Link href="/menu" className="transition-colors hover:text-red-600 dark:hover:text-red-400">
              Browse Menu
            </Link>
            <Link href="/login" className="transition-colors hover:text-red-600 dark:hover:text-red-400">
              Sign In
            </Link>
            <Link href="/signup" className="transition-colors hover:text-red-600 dark:hover:text-red-400">
              Sign Up
            </Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">
            Contact
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Have questions or need help?
          </p>
          <p className="mt-2 text-sm">Email: support@pizzahub.com</p>
        </div>
      </div>

      <div className="border-t border-gray-200 px-6 py-5 text-center text-sm text-gray-500 dark:border-white/10 dark:text-gray-500">
        © {new Date().getFullYear()} PizzaHub. All rights reserved.
      </div>
    </footer>
  );
}