"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    const role = session.user.role;

    if (role === "admin") {
      router.replace("/admin/dashboard");
    } else if (role === "vendor") {
      router.replace("/vendor/dashboard");
    } else {
      router.replace("/customer/dashboard");
    }
  }, [session, isPending, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-gray-500">Redirecting to your dashboard...</p>
    </div>
  );
}