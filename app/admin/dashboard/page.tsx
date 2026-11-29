"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  UserRound,
  Store,
  Pizza,
  ShoppingBag,
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  LoaderCircle,
  ArrowRight,
  LayoutDashboard,
  TrendingUp,
  Wallet,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type DashboardStats = {
  totalUsers: number;
  totalCustomers: number;
  totalVendors: number;
  totalMenuItems: number;
  pendingMenuItems: number;
  approvedMenuItems: number;
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  rejectedOrders: number;
  totalTransactions: number;
  paidTransactions: number;
  failedTransactions: number;
  totalRevenue: number;
  revenueByCurrency: Record<string, number>;
};

type DashboardData = {
  success: boolean;
  stats: DashboardStats;
  recentOrders: any[];
  recentTransactions: any[];
};

const statCards = [
  {
    title: "Total Users",
    key: "totalUsers",
    description: "Registered accounts",
    icon: Users,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
  },
  {
    title: "Total Vendors",
    key: "totalVendors",
    description: "Restaurant owners",
    icon: Store,
    color: "bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400",
  },
  {
    title: "Total Customers",
    key: "totalCustomers",
    description: "Registered customers",
    icon: UserRound,
    color: "bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400",
  },
  {
    title: "Total Menu Items",
    key: "totalMenuItems",
    description: "Submitted menu items",
    icon: Pizza,
    color: "bg-red-50 text-[#a51d26] dark:bg-red-950/50 dark:text-red-400",
  },
  {
    title: "Pending Items",
    key: "pendingMenuItems",
    description: "Awaiting approval",
    icon: Clock,
    color: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
  },
  {
    title: "Total Transactions",
    key: "totalTransactions",
    description: "Vendor subscriptions",
    icon: CreditCard,
    color: "bg-green-50 text-green-600 dark:bg-green-950/50 dark:text-green-400",
  },
] as const;

const chartColors = {
  red: "#a51d26",
  green: "#16a34a",
  amber: "#f59e0b",
  blue: "#3b82f6",
};

const chartText = "var(--muted-foreground)";

const chartTooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  color: "var(--card-foreground)",
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/api/admin/dashboard");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load dashboard.");
      }

      setDashboard(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "admin") {
      router.replace("/dashboard");
      return;
    }

    fetchDashboard();
  }, [session, isPending, router]);

  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffaf5] dark:bg-[#170908]">
        <LoaderCircle size={34} className="animate-spin text-[#a51d26]" />
      </div>
    );
  }

  if (!session || session.user.role !== "admin") {
    return null;
  }

  const stats = dashboard?.stats;
  const adminName = session.user.name || "Admin";

  const menuChartData = [
    { name: "Approved", count: stats?.approvedMenuItems || 0 },
    { name: "Pending", count: stats?.pendingMenuItems || 0 },
  ];

  const orderChartData = [
    { name: "Pending", count: stats?.pendingOrders || 0 },
    { name: "Accepted", count: stats?.acceptedOrders || 0 },
    { name: "Rejected", count: stats?.rejectedOrders || 0 },
  ];

  const transactionChartData = [
    { name: "Paid", value: stats?.paidTransactions || 0 },
    { name: "Failed", value: stats?.failedTransactions || 0 },
  ];

  return (
    <main className="min-h-screen bg-[#fffaf5] px-5 py-8 text-[#29201e] dark:bg-[#170908] dark:text-[#faf0e8] md:px-8 lg:px-10">
      <section className="relative mb-10 overflow-hidden rounded-[28px] bg-gradient-to-r from-[#762126] via-[#a52d2e] to-[#bd4938] px-7 py-10 text-white shadow-lg md:px-10 md:py-12">
        <div className="absolute -right-16 -top-28 h-80 w-80 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-32 right-44 h-72 w-72 rounded-full border-[35px] border-white/5" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide">
            <LayoutDashboard size={15} />
            ADMIN DASHBOARD
          </div>

          <h1 className="text-3xl font-bold leading-tight md:text-4xl">
            Welcome back, {adminName}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-white/85 md:text-base">
            Manage your PizzaHub platform, monitor restaurant activity,
            review menu submissions, and keep track of transactions.
          </p>

          <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#a51d26]">
            Platform Overview
            <ArrowRight size={17} />
          </div>
        </div>

        <Pizza
          size={190}
          strokeWidth={1}
          className="absolute -bottom-12 -right-8 rotate-[-20deg] text-white/10 md:right-12"
        />
      </section>

      <section className="mb-6">
        <p className="text-sm font-medium text-[#a51d26] dark:text-red-400">
          Administration
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[#29201e] dark:text-[#faf0e8] md:text-3xl">
          Platform Overview
        </h2>
        <p className="mt-2 text-sm text-[#8a7771] dark:text-[#b0a19a]">
          Here&apos;s what&apos;s happening across your PizzaHub platform.
        </p>
      </section>

      {error && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <button onClick={fetchDashboard} className="font-semibold underline">
            Try again
          </button>
        </div>
      )}

      {stats && (
        <>
          <section>
            <div className="mb-5">
              <h3 className="text-xl font-bold text-[#29201e] dark:text-[#faf0e8]">
                Platform Statistics
              </h3>
              <p className="mt-1 text-sm text-[#8a7771] dark:text-[#b0a19a]">
                Important numbers at a glance.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {statCards.map((card) => {
                const Icon = card.icon;
                const value = stats[card.key] ?? 0;

                return (
                  <div
                    key={card.key}
                    className="rounded-[22px] border border-[#f0e2dc] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-white/10 dark:bg-[#231412]"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-[#8a7771] dark:text-[#b0a19a]">
                        {card.title}
                      </p>

                      <div className={`rounded-2xl p-3 ${card.color}`}>
                        <Icon size={22} />
                      </div>
                    </div>

                    <h3 className="mt-5 text-3xl font-bold text-[#29201e] dark:text-[#faf0e8]">
                      {value.toLocaleString()}
                    </h3>

                    <p className="mt-2 text-xs text-[#a18e87] dark:text-[#b0a19a]">
                      {card.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-10">
            <div className="mb-5">
              <h3 className="text-xl font-bold text-[#29201e] dark:text-[#faf0e8]">
                Activity Overview
              </h3>
              <p className="mt-1 text-sm text-[#8a7771] dark:text-[#b0a19a]">
                Visualize menu submissions and customer orders.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard
                title="Menu Item Status"
                description="Approved and pending menu submissions"
                icon={<Pizza size={21} />}
                iconColor="bg-red-50 text-[#a51d26] dark:bg-red-950/50 dark:text-red-400"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={menuChartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: chartText, fontSize: 12 }} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Bar dataKey="count" name="Menu Items" radius={[8, 8, 0, 0]}>
                      <Cell fill={chartColors.green} />
                      <Cell fill={chartColors.amber} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard
                title="Order Status"
                description="Customer order status overview"
                icon={<ShoppingBag size={21} />}
                iconColor="bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={orderChartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: chartText, fontSize: 12 }} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Bar dataKey="count" name="Orders" radius={[8, 8, 0, 0]}>
                      <Cell fill={chartColors.amber} />
                      <Cell fill={chartColors.green} />
                      <Cell fill={chartColors.red} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          </section>

          <section className="mt-10">
            <div className="mb-5">
              <h3 className="text-xl font-bold text-[#29201e] dark:text-[#faf0e8]">
                Transaction Overview
              </h3>
              <p className="mt-1 text-sm text-[#8a7771] dark:text-[#b0a19a]">
                Monitor vendor subscription payments.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <TransactionCard
                title="Total Transactions"
                value={stats.totalTransactions}
                icon={<CreditCard size={22} />}
                color="bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400"
              />

              <TransactionCard
                title="Successful Payments"
                value={stats.paidTransactions}
                icon={<CheckCircle size={22} />}
                color="bg-green-50 text-green-600 dark:bg-green-950/50 dark:text-green-400"
              />

              <TransactionCard
                title="Failed Payments"
                value={stats.failedTransactions}
                icon={<XCircle size={22} />}
                color="bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
              />
            </div>

            <div className="mt-6 rounded-[22px] border border-[#f0e2dc] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#231412]">
              <div className="mb-5">
                <h4 className="text-lg font-bold text-[#29201e] dark:text-[#faf0e8]">
                  Payment Status Distribution
                </h4>
                <p className="mt-1 text-xs text-[#8a7771] dark:text-[#b0a19a]">
                  Successful and failed subscription payments.
                </p>
              </div>

              <div className="grid items-center gap-5 md:grid-cols-2">
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={transactionChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        innerRadius={55}
                        paddingAngle={4}
                      >
                        <Cell fill={chartColors.green} />
                        <Cell fill={chartColors.red} />
                      </Pie>
                      <Tooltip contentStyle={chartTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full bg-green-600" />
                      <span className="text-sm font-medium text-[#66534e] dark:text-[#c5b5ae]">
                        Paid Transactions
                      </span>
                    </div>
                    <span className="font-bold text-[#29201e] dark:text-[#faf0e8]">
                      {stats.paidTransactions}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full bg-red-600" />
                      <span className="text-sm font-medium text-[#66534e] dark:text-[#c5b5ae]">
                        Failed Transactions
                      </span>
                    </div>
                    <span className="font-bold text-[#29201e] dark:text-[#faf0e8]">
                      {stats.failedTransactions}
                    </span>
                  </div>

                  <div className="border-t border-[#f0e2dc] pt-4 dark:border-white/10">
                    <p className="text-sm text-[#8a7771] dark:text-[#b0a19a]">
                      Total Transactions
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#29201e] dark:text-[#faf0e8]">
                      {stats.totalTransactions.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-[22px] border border-[#f0e2dc] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#231412]">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400">
                  <Wallet size={22} />
                </div>

                <div>
                  <p className="text-sm text-[#8a7771] dark:text-[#b0a19a]">
                    Total Subscription Revenue
                  </p>

                  <h4 className="mt-1 text-2xl font-bold text-[#29201e] dark:text-[#faf0e8]">
                    {Object.entries(stats.revenueByCurrency || {})
                      .map(
                        ([currency, amount]) =>
                          `${currency.toUpperCase()} ${amount.toLocaleString()}`
                      )
                      .join(" / ") || "No revenue recorded"}
                  </h4>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="rounded-[22px] bg-gradient-to-r from-[#fff0e8] to-[#fff8f2] p-6 dark:from-[#32201c] dark:to-[#271714]">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white p-3 text-[#a51d26] dark:bg-[#3b2420] dark:text-red-400">
                  <TrendingUp size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-[#29201e] dark:text-[#faf0e8]">
                    Platform Growth
                  </h4>
                  <p className="mt-1 text-sm text-[#8a7771] dark:text-[#b0a19a]">
                    {stats.totalUsers} registered users on PizzaHub.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[22px] bg-gradient-to-r from-[#fff0e8] to-[#fff8f2] p-6 dark:from-[#32201c] dark:to-[#271714]">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white p-3 text-[#a51d26] dark:bg-[#3b2420] dark:text-red-400">
                  <Clock size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-[#29201e] dark:text-[#faf0e8]">
                    Items Awaiting Review
                  </h4>
                  <p className="mt-1 text-sm text-[#8a7771] dark:text-[#b0a19a]">
                    {stats.pendingMenuItems} menu items need admin attention.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {!stats && !error && (
        <div className="rounded-[22px] border border-[#f0e2dc] bg-white p-10 text-center text-sm text-[#8a7771] dark:border-white/10 dark:bg-[#231412] dark:text-[#b0a19a]">
          No dashboard information is available.
        </div>
      )}
    </main>
  );
}

function ChartCard({
  title,
  description,
  icon,
  iconColor,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconColor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[22px] border border-[#f0e2dc] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#231412]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h4 className="text-lg font-bold text-[#29201e] dark:text-[#faf0e8]">
            {title}
          </h4>
          <p className="mt-1 text-xs text-[#8a7771] dark:text-[#b0a19a]">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconColor}`}>{icon}</div>
      </div>

      <div className="h-[280px] w-full">{children}</div>
    </div>
  );
}

function TransactionCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-[22px] border border-[#f0e2dc] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#231412]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#8a7771] dark:text-[#b0a19a]">
          {title}
        </p>
        <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
      </div>

      <p className="mt-5 text-3xl font-bold text-[#29201e] dark:text-[#faf0e8]">
        {value.toLocaleString()}
      </p>
    </div>
  );
}