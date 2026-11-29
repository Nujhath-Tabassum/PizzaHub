
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

import {
  ShoppingBag,
  Clock3,
  CheckCircle2,
  ArrowRight,
  Pizza,
  Plus,
  PackageOpen,
  LoaderCircle,
  RefreshCw,
  Trophy,
  Crown,
  LockKeyhole,
  Compass,
  HeartHandshake,
  MessageSquareText,
} from "lucide-react";

interface Order {
  _id: string;
  itemName: string;
  itemImage: string;
  price: number;
  deliveryDate: string;
  status: string;
  createdAt: string;
}

interface AchievementStats {
  totalOrders: number;
  differentPizzas: number;
  completedOrders: number;
  reviewsCount: number;
}

export default function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [error, setError] = useState("");

  const [achievementStats, setAchievementStats] =
    useState<AchievementStats | null>(null);
  const [loadingAchievements, setLoadingAchievements] = useState(true);
  const [achievementError, setAchievementError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "customer") {
      router.replace("/dashboard");
      return;
    }

    const fetchDashboardData = async () => {
      // Fetch orders
      try {
        setLoadingOrders(true);
        setError("");

        const response = await apiRequest("/api/orders/my");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load your orders.");
        }

        setOrders(data.orders || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading orders."
        );
      } finally {
        setLoadingOrders(false);
      }

      // Fetch achievement statistics
      try {
        setLoadingAchievements(true);
        setAchievementError("");

        const response = await apiRequest("/api/orders/achievements/my");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load achievements."
          );
        }

        setAchievementStats(data.achievements);
      } catch (err) {
        setAchievementError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading achievements."
        );
      } finally {
        setLoadingAchievements(false);
      }
    };

    fetchDashboardData();
  }, [session, isPending, router]);

  if (isPending || !session || session.user.role !== "customer") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fffaf5] transition-colors dark:bg-[#170908]">
        <LoaderCircle className="animate-spin text-[#a51d26]" size={35} />
      </div>
    );
  }

  const firstName = session.user.name?.split(" ")[0] || "Customer";

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const acceptedOrders = orders.filter(
    (order) => order.status === "accepted"
  ).length;

  const stats = [
    {
      title: "Total Orders",
      value: totalOrders,
      description: "All your orders",
      icon: ShoppingBag,
      color: "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300",
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      description: "Waiting for confirmation",
      icon: Clock3,
      color: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      title: "Accepted Orders",
      value: acceptedOrders,
      description: "Confirmed by vendors",
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-300",
    },
  ];

 const achievements = [
  {
    title: "First Bite",
    description: "Place your first pizza order.",
    icon: Pizza,
    current: achievementStats?.totalOrders || 0,
    goal: 1,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Pizza Explorer",
    description: "Try 5 different pizzas.",
    icon: Compass,
    current: achievementStats?.differentPizzas || 0,
    goal: 5,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Loyal Customer",
    description: "Complete 10 orders.",
    icon: HeartHandshake,
    current: achievementStats?.completedOrders || 0,
    goal: 10,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Review Master",
    description: "Write 5 reviews.",
    icon: MessageSquareText,
    current: achievementStats?.reviewsCount || 0,
    goal: 5,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Pizza Lover",
    description: "Complete 20 orders.",
    icon: Crown,
    current: achievementStats?.completedOrders || 0,
    goal: 20,
    color: "bg-orange-100 text-orange-600",
  },
];

  const unlockedAchievements = achievementStats
    ? achievements.filter(
        (achievement) => achievement.current >= achievement.goal
      ).length
    : 0;

  const recentOrders = orders.slice(0, 3);

  return (
    <main className="min-h-screen bg-[#fffaf5] text-[#392b27] transition-colors dark:bg-[#170908] dark:text-[#faf0e8]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-12">
        {/* Welcome Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#781b22] via-[#a51d26] to-[#c33b32] p-7 text-white shadow-lg sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white/90">
              <Pizza size={15} />
              CUSTOMER DASHBOARD
            </span>

            <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-white/80 sm:text-base">
              Your next favorite pizza is just a few clicks away.
              Explore our menu and discover something delicious.
            </p>

            <Link
              href="/menu"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#a51d26] shadow-md transition hover:-translate-y-0.5 hover:bg-[#fff3e9]"
            >
              Explore Menu
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-28 right-24 h-64 w-64 rounded-full border-[35px] border-white/5" />

          <Pizza
            size={190}
            strokeWidth={0.8}
            className="pointer-events-none absolute -bottom-8 right-8 hidden rotate-12 text-white/10 lg:block"
          />
        </section>

        {/* Statistics */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#392b27] dark:text-[#faf0e8]">
              Your Order Overview
            </h2>
            <p className="mt-1 text-sm text-[#89776e] dark:text-gray-400">
              Keep track of your ordering activity.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-[#f0e5dc] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-[#482323] dark:bg-[#241311]"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#89776e] dark:text-gray-400">
                        {stat.title}
                      </p>

                      <h3 className="mt-3 text-3xl font-bold text-[#392b27] dark:text-[#faf0e8]">
                        {loadingOrders ? "--" : stat.value}
                      </h3>

                      <p className="mt-2 text-xs text-[#a18f86] dark:text-gray-500">
                        {stat.description}
                      </p>
                    </div>

                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.color}`}
                    >
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Achievements */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Trophy className="text-[#b7791f]" size={23} />
                <h2 className="text-xl font-bold text-[#392b27] dark:text-[#faf0e8]">
                  Your Achievements
                </h2>
              </div>

              <p className="mt-1 text-sm text-[#89776e] dark:text-gray-400">
                Earn badges as you explore PizzaHub.
              </p>
            </div>

            {!loadingAchievements && achievementStats && (
              <span className="rounded-full bg-[#fff0e7] px-4 py-2 text-sm font-semibold text-[#a51d26] dark:bg-[#3b1c18] dark:text-red-300">
                {unlockedAchievements} / {achievements.length} Unlocked
              </span>
            )}
          </div>

          {loadingAchievements ? (
            <div className="flex items-center justify-center rounded-3xl border border-[#f0e5dc] bg-white py-12 dark:border-[#482323] dark:bg-[#241311]">
              <LoaderCircle
                className="animate-spin text-[#a51d26]"
                size={25}
              />
              <span className="ml-3 text-sm text-[#89776e] dark:text-gray-400">
                Loading achievements...
              </span>
            </div>
          ) : achievementError ? (
            <div className="rounded-2xl border border-red-200 bg-white p-6 text-center dark:border-red-900 dark:bg-[#241311]">
              <p className="text-sm text-red-600 dark:text-red-400">
                {achievementError}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#a51d26] dark:text-red-400"
              >
                <RefreshCw size={14} />
                Try Again
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((achievement) => {
                const Icon = achievement.icon;
                const unlocked = achievement.current >= achievement.goal;

                const progress = Math.min(
                  (achievement.current / achievement.goal) * 100,
                  100
                );

                return (
                  <div
                    key={achievement.title}
                    className={`relative overflow-hidden rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:bg-[#241311] ${
                      unlocked
                        ? "border-[#e8c78d] dark:border-[#77522b]"
                        : "border-[#f0e5dc] dark:border-[#482323]"
                    }`}
                  >
                    {unlocked && (
                      <span className="absolute right-4 top-4 rounded-full bg-green-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-green-700 dark:bg-green-950 dark:text-green-300">
                        Unlocked
                      </span>
                    )}

                    <div className="flex items-center gap-4">
                     <div
  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${achievement.color}`}
>
  <Icon size={26} strokeWidth={1.8} />
</div>

                      <div>
                        <h3 className="font-bold text-[#392b27] dark:text-[#faf0e8]">
                          {achievement.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#89776e] dark:text-gray-400">
                          {achievement.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-[#89776e] dark:text-gray-400">
                          Progress
                        </span>

                        <span className="text-xs font-bold text-[#a51d26] dark:text-red-400">
                          {Math.min(
                            achievement.current,
                            achievement.goal
                          )}{" "}
                          / {achievement.goal}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#f4e9e1] dark:bg-[#432521]">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            unlocked ? "bg-green-500" : "bg-[#b83a32]"
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-xs font-medium">
                      {unlocked ? (
                        <span className="text-green-600 dark:text-green-400">
                          <CheckCircle2
                            size={14}
                            className="mr-1 inline"
                          />
                          Achievement unlocked!
                        </span>
                      ) : (
                        <span className="text-[#a18f86] dark:text-gray-500">
                          <LockKeyhole
                            size={13}
                            className="mr-1 inline"
                          />
                          Keep going to unlock
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Orders */}
        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#392b27] dark:text-[#faf0e8]">
                Recent Orders
              </h2>
              <p className="mt-1 text-sm text-[#89776e] dark:text-gray-400">
                Your latest pizza orders in one place.
              </p>
            </div>

            <Link
              href="/customer/orders"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#a51d26] transition hover:text-[#781b22] dark:text-red-400 dark:hover:text-red-300"
            >
              View All Orders
              <ArrowRight size={16} />
            </Link>
          </div>

          {loadingOrders ? (
            <div className="mt-5 flex items-center justify-center rounded-3xl border border-[#f0e5dc] bg-white py-16 dark:border-[#482323] dark:bg-[#241311]">
              <LoaderCircle className="animate-spin text-[#a51d26]" size={30} />
              <span className="ml-3 text-sm text-[#89776e] dark:text-gray-400">
                Loading your orders...
              </span>
            </div>
          ) : error ? (
            <div className="mt-5 rounded-3xl border border-red-200 bg-white px-6 py-12 text-center dark:border-red-900 dark:bg-[#241311]">
              <p className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#a51d26] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#851820]"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          ) : recentOrders.length > 0 ? (
            <div className="mt-5 space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#f0e5dc] bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-[#482323] dark:bg-[#241311]"
                >
                  <img
                    src={order.itemImage}
                    alt={order.itemName}
                    className="h-20 w-20 rounded-xl object-cover"
                  />

                  <div className="flex-1">
                    <h3 className="font-bold text-[#392b27] dark:text-[#faf0e8]">
                      {order.itemName}
                    </h3>
                    <p className="mt-1 text-sm text-[#89776e] dark:text-gray-400">
                      Delivery: {order.deliveryDate}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#a51d26] dark:text-red-400">
                      ৳{order.price}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-semibold capitalize ${
                      order.status === "accepted"
                        ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
                        : order.status === "pending"
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                          : order.status === "cancelled"
                            ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                            : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              ))}

              <div className="pt-2 text-center">
                <Link
                  href="/customer/orders"
                  className="inline-flex items-center gap-2 rounded-full bg-[#a51d26] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#851820]"
                >
                  View All Orders
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#e8d6c9] bg-white px-6 py-14 text-center shadow-sm dark:border-[#482323] dark:bg-[#241311]">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#fff0e7] dark:bg-[#3b1c18]">
                <PackageOpen
                  size={35}
                  className="text-[#b83a32] dark:text-red-400"
                />
              </div>

              <h3 className="mt-6 text-lg font-bold text-[#392b27] dark:text-[#faf0e8]">
                Your order history starts here!
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-[#89776e] dark:text-gray-400">
                You haven&apos;t placed any orders yet. Browse our delicious
                pizza collection and find your new favorite.
              </p>

              <Link
                href="/menu"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#a51d26] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#851820]"
              >
                <Plus size={17} />
                Order Your First Pizza
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
