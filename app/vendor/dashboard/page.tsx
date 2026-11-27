"use client";

import { authClient } from "@/lib/auth-client";

export default function VendorDashboard() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        Loading dashboard...
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-[#a51d26]">
          Vendor Dashboard
        </h1>

        <p className="mt-3 text-[#806d64]">
          Welcome, {session.user.name}!
        </p>
      </div>
    </main>
  );
}