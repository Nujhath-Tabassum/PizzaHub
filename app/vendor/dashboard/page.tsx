"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Pizza,
  Clock,
  CheckCircle,
  Plus,
  ClipboardList,
  UtensilsCrossed,
  CreditCard,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

interface MenuItem {
  _id: string;
  status: string;
  isAvailable: boolean;
}

interface VendorOrder {
  _id: string;
  status: string;
}

interface DashboardStats {
  totalItems: number;
  activeItems: number;
  pendingOrders: number;
  acceptedOrders: number;
}

export default function VendorDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState<DashboardStats>({
    totalItems: 0,
    activeItems: 0,
    pendingOrders: 0,
    acceptedOrders: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    } else if (!isPending && session?.user.role !== "vendor") {
      router.replace("/");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session || session.user.role !== "vendor") {
      return;
    }

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [menuResponse, orderResponse] = await Promise.all([
          apiRequest("/api/menu/vendor"),
          apiRequest("/api/orders/vendor"),
        ]);

        const menuResult = await menuResponse.json();
        const orderResult = await orderResponse.json();

        if (!menuResponse.ok) {
          throw new Error(
            menuResult.message || "Failed to load menu statistics."
          );
        }

        if (!orderResponse.ok) {
          throw new Error(
            orderResult.message || "Failed to load order statistics."
          );
        }

        const items: MenuItem[] = menuResult.items || [];
        const orders: VendorOrder[] = orderResult.orders || [];

        setStats({
          totalItems: items.length,
          activeItems: items.filter(
            (item) => item.isAvailable && item.status === "approved"
          ).length,
          pendingOrders: orders.filter(
            (order) => order.status === "pending"
          ).length,
          acceptedOrders: orders.filter(
            (order) => order.status === "accepted"
          ).length,
        });
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [isPending, session]);

  if (isPending || !session || session.user.role !== "vendor" || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#fffaf5] dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#c62828]" />
      </div>
    );
  }

  const subscriptionPlan =
    (session.user as typeof session.user & {
      subscriptionPlan?: string;
    }).subscriptionPlan || "free";

  const dashboardCards = [
    {
      title: "Total Menu Items",
      value: stats.totalItems,
      description: "Items in your menu",
      icon: Pizza,
    },
    {
      title: "Active Items",
      value: stats.activeItems,
      description: "Currently available",
      icon: UtensilsCrossed,
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders,
      description: "Waiting for your response",
      icon: Clock,
    },
    {
      title: "Accepted Orders",
      value: stats.acceptedOrders,
      description: "Orders you've accepted",
      icon: CheckCircle,
    },
  ];

  const quickLinks = [
    {
      title: "My Menu Items",
      description: "View and manage your restaurant menu.",
      href: "/vendor/menu",
      icon: Pizza,
    },
    {
      title: "Add Menu Item",
      description: "Add a new pizza or other menu item.",
      href: "/vendor/menu/add",
      icon: Plus,
    },
    {
      title: "Customer Orders",
      description: "View and manage customer orders.",
      href: "/vendor/orders",
      icon: ClipboardList,
    },
    {
      title: "Subscription",
      description: "Manage your subscription plan.",
      href: "/vendor/subscription",
      icon: CreditCard,
    },
  ];

  return (
    <main className="min-h-screen bg-[#fffaf5] px-5 py-10 text-[#351c1c] dark:bg-[#170908] dark:text-[#faf0e8] sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Section */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#c62828] dark:text-red-400">
              Vendor Dashboard
            </p>

            <h1 className="text-3xl font-bold text-[#351c1c] dark:text-[#fff0e8] sm:text-4xl">
              Welcome, {session.user.name}!
            </h1>

            <p className="mt-2 text-[#806d64] dark:text-gray-400">
              Here&apos;s an overview of your restaurant&apos;s activity.
            </p>
          </div>

          <Link
            href="/vendor/menu/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c62828] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#a51d26]"
          >
            <Plus size={18} />
            Add Menu Item
          </Link>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-[#f0e2d9] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-[#482323] dark:bg-[#241311]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0e8] dark:bg-[#482323]">
                    <Icon className="h-6 w-6 text-[#c62828] dark:text-red-400" />
                  </div>

                  <span className="text-3xl font-bold text-[#351c1c] dark:text-[#fff0e8]">
                    {card.value}
                  </span>
                </div>

                <h2 className="mt-5 font-semibold text-[#654b43] dark:text-gray-200">
                  {card.title}
                </h2>

                <p className="mt-1 text-sm text-[#947d73] dark:text-gray-400">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Subscription Plan */}
        <div className="mb-10 flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-[#351c1c] to-[#a51d26] p-6 text-white shadow-md sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-sm font-medium text-white/70">
              Your Current Subscription
            </p>

            <h2 className="mt-2 text-2xl font-bold capitalize">
              {subscriptionPlan} Plan
            </h2>

            <p className="mt-2 text-sm text-white/80">
              {subscriptionPlan === "premium"
                ? "Enjoy unlimited active menu items and Premium benefits."
                : "You can have up to 3 active menu items with your Free plan."}
            </p>
          </div>

          <Link
            href="/vendor/subscription"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#a51d26] transition hover:bg-[#fff0e8] sm:self-center"
          >
            Manage Subscription
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Quick Actions */}
        <div>
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-[#351c1c] dark:text-[#fff0e8]">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-[#806d64] dark:text-gray-400">
              Manage your restaurant from one place.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {quickLinks.map((link) => {
              const Icon = link.icon;

              return (
                <Link
                  key={link.title}
                  href={link.href}
                  className="group flex items-center gap-4 rounded-2xl border border-[#f0e2d9] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#e7b8a8] hover:shadow-md dark:border-[#482323] dark:bg-[#241311] dark:hover:border-[#854040]"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#fff0e8] transition group-hover:bg-[#ffe4d7] dark:bg-[#482323] dark:group-hover:bg-[#593333]">
                    <Icon className="h-7 w-7 text-[#c62828] dark:text-red-400" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-[#351c1c] dark:text-[#fff0e8]">
                      {link.title}
                    </h3>

                    <p className="mt-1 text-sm text-[#806d64] dark:text-gray-400">
                      {link.description}
                    </p>
                  </div>

                  <ArrowRight
                    size={20}
                    className="shrink-0 text-[#c62828] transition group-hover:translate-x-1 dark:text-red-400"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}