"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Receipt,
  Search,
  RefreshCw,
  LoaderCircle,
  CheckCircle2,
  XCircle,
  Clock,
  CreditCard,
  AlertCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type Transaction = {
  _id: string;
  stripeInvoiceId?: string;
  stripeSubscriptionId?: string;
  stripeEventId?: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  status: "paid" | "failed";
  type: string;
  createdAt: string;
};

export default function AdminTransactionsPage() {
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/api/admin/transactions");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load transactions.");
      }

      setTransactions(data.transactions || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading transactions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const { data: session } = await authClient.getSession();

        if (!session?.user) {
          router.replace("/login");
          return;
        }

        if ((session.user as { role?: string }).role !== "admin") {
          router.replace("/dashboard");
          return;
        }

        fetchTransactions();
      } catch {
        router.replace("/login");
      }
    };

    checkAdmin();
  }, [router]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        transaction.vendorId?.toLowerCase().includes(searchValue) ||
        transaction.plan?.toLowerCase().includes(searchValue) ||
        transaction.type?.toLowerCase().includes(searchValue) ||
        transaction.stripeInvoiceId?.toLowerCase().includes(searchValue) ||
        transaction.stripeSubscriptionId
          ?.toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        statusFilter === "all" || transaction.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [transactions, search, statusFilter]);

  const paidTransactions = transactions.filter(
    (transaction) => transaction.status === "paid"
  ).length;

  const failedTransactions = transactions.filter(
    (transaction) => transaction.status === "failed"
  ).length;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fffaf5] dark:bg-[#170908]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="h-9 w-9 animate-spin text-[#a51d26]" />
          <p className="text-sm text-gray-500 dark:text-[#b0a19a]">
            Loading transactions...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] px-5 py-8 text-[#29201e] transition-colors dark:bg-[#170908] dark:text-[#faf0e8] sm:px-8 lg:px-10 xl:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#a51d26] dark:text-[#ffaaa5]">
              <Receipt size={17} />
              Administration
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-[#faf0e8] sm:text-3xl">
              Transactions
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-[#b0a19a]">
              View and monitor all vendor subscription transactions.
            </p>
          </div>

          <button
            onClick={fetchTransactions}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#f0e2dc] bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-[#fff1f0] hover:text-[#a51d26] dark:border-[#ffffff1f] dark:bg-[#231412] dark:text-[#d6c5bd] dark:hover:bg-[#402624] dark:hover:text-[#ffaaa5]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-red-700 dark:text-red-300">
              <AlertCircle size={18} />
              {error}
            </div>

            <button
              onClick={fetchTransactions}
              className="text-sm font-semibold text-red-700 hover:underline dark:text-red-300"
            >
              Try again
            </button>
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#f0e2dc] bg-white p-5 shadow-sm dark:border-[#ffffff1f] dark:bg-[#231412]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-[#b0a19a]">
                  Total Transactions
                </p>
                <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-[#faf0e8]">
                  {transactions.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[#fff1f0] p-3 text-[#a51d26] dark:bg-[#402624] dark:text-[#ffaaa5]">
                <CreditCard size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#f0e2dc] bg-white p-5 shadow-sm dark:border-[#ffffff1f] dark:bg-[#231412]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-[#b0a19a]">
                  Paid Transactions
                </p>
                <h2 className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">
                  {paidTransactions}
                </h2>
              </div>

              <div className="rounded-xl bg-green-50 p-3 text-green-600 dark:bg-green-950/40 dark:text-green-400">
                <CheckCircle2 size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#f0e2dc] bg-white p-5 shadow-sm dark:border-[#ffffff1f] dark:bg-[#231412]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-[#b0a19a]">
                  Failed Transactions
                </p>
                <h2 className="mt-2 text-3xl font-bold text-red-600 dark:text-red-400">
                  {failedTransactions}
                </h2>
              </div>

              <div className="rounded-xl bg-red-50 p-3 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                <XCircle size={23} />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#f0e2dc] bg-white shadow-sm dark:border-[#ffffff1f] dark:bg-[#231412]">
          <div className="flex flex-col gap-4 border-b border-[#f0e2dc] p-5 dark:border-[#ffffff1f] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-[#faf0e8]">
                All Transactions
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-[#b0a19a]">
                {filteredTransactions.length} transactions found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#b0a19a]"
                />

                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-[#f0e2dc] bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#a51d26] dark:border-[#ffffff1f] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-[#8f817b] sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-[#f0e2dc] bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-[#a51d26] dark:border-[#ffffff1f] dark:bg-[#170908] dark:text-[#faf0e8]"
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#fffaf5] dark:bg-[#170908]">
                <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-[#b0a19a]">
                  <th className="px-5 py-4">Transaction</th>
                  <th className="px-5 py-4">Vendor ID</th>
                  <th className="px-5 py-4">Plan</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#f5ece7] dark:divide-[#ffffff1f]">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction._id}
                      className="transition hover:bg-[#fffaf5] dark:hover:bg-[#322220]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800 dark:text-[#faf0e8]">
                          {transaction.type || "Subscription"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400 dark:text-[#8f817b]">
                          {transaction._id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[180px] truncate text-sm text-gray-600 dark:text-[#d6c5bd]">
                          {transaction.vendorId}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-[#fff1f0] px-3 py-1.5 text-xs font-semibold capitalize text-[#a51d26] dark:bg-[#402624] dark:text-[#ffaaa5]">
                          {transaction.plan}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-800 dark:text-[#faf0e8]">
                        {formatAmount(
                          transaction.amount,
                          transaction.currency
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600 dark:text-[#d6c5bd]">
                        {formatDate(transaction.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        {transaction.status === "paid" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold capitalize text-green-700 dark:bg-green-950/40 dark:text-green-300">
                            <CheckCircle2 size={14} />
                            Paid
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold capitalize text-red-700 dark:bg-red-950/40 dark:text-red-300">
                            <XCircle size={14} />
                            Failed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <div className="mb-3 rounded-full bg-[#fff1f0] p-4 text-[#a51d26] dark:bg-[#402624] dark:text-[#ffaaa5]">
                          {transactions.length === 0 ? (
                            <Receipt size={26} />
                          ) : (
                            <Search size={26} />
                          )}
                        </div>

                        <p className="font-semibold text-gray-800 dark:text-[#faf0e8]">
                          {transactions.length === 0
                            ? "No transactions yet"
                            : "No matching transactions"}
                        </p>

                        <p className="mt-1 text-sm text-gray-500 dark:text-[#b0a19a]">
                          {transactions.length === 0
                            ? "Transactions will appear here when vendors subscribe."
                            : "Try changing your search or filter."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 text-xs text-gray-400 dark:text-[#8f817b]">
          <Clock size={14} />
          Transaction records are displayed in newest-first order.
        </div>
      </div>
    </main>
  );
}