"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarDays,
  MapPin,
  Mail,
  UserRound,
  MessageSquare,
  LoaderCircle,
  RefreshCw,
  Package,
} from "lucide-react";

interface Order {
  _id: string;
  itemName: string;
  itemImage?: string;
  price: number;
  customerId: string;
  customer?: {
    name: string;
    email: string;
  } | null;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  createdAt: string;
}

const formatDate = (date: string) => {
  if (!date) return "Not available";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-US",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
};

const statusStyles = {
  pending:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  accepted:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  rejected:
    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  cancelled:
    "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
};

export default function VendorOrdersPage() {
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/api/orders/vendor");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load orders.");
      }

      setOrders(data.orders || []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user) {
      fetchOrders();
    }
  }, [session, fetchOrders]);

  const updateOrderStatus = async (
    orderId: string,
    action: "accept" | "reject"
  ) => {
    try {
      setProcessingId(orderId);
      setError("");
      setSuccessMessage("");

      const response = await apiRequest(
        `/api/orders/${orderId}/${action}`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update order.");
      }

      setSuccessMessage(data.message);
      await fetchOrders();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const acceptedOrders = orders.filter(
    (order) => order.status === "accepted"
  ).length;

  const rejectedOrders = orders.filter(
    (order) => order.status === "rejected"
  ).length;

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color:
        "bg-red-50 text-[#a51d26] dark:bg-red-950/40 dark:text-red-400",
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      icon: Clock,
      color:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
    },
    {
      title: "Accepted Orders",
      value: acceptedOrders,
      icon: CheckCircle2,
      color:
        "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400",
    },
    {
      title: "Rejected Orders",
      value: rejectedOrders,
      icon: XCircle,
      color:
        "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
    },
  ];

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-[#806d64] dark:text-gray-400">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] px-4 py-8 text-[#29201e] dark:bg-[#170908] dark:text-[#faf0e8] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#a51d26] dark:text-red-400">
              Customer Orders
            </h1>

            <p className="mt-2 text-sm text-[#806d64] dark:text-gray-400 sm:text-base">
              Manage orders placed for your menu items.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#eadbd0] bg-white px-4 py-2.5 text-sm font-medium text-[#806d64] transition hover:bg-[#fff1e8] disabled:opacity-50 dark:border-[#482323] dark:bg-[#241311] dark:text-gray-300 dark:hover:bg-[#321a17]"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh Orders
          </button>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-[#f0e5dc] bg-white p-5 shadow-sm dark:border-[#482323] dark:bg-[#241311]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#806d64] dark:text-gray-400">
                      {stat.title}
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-[#39251f] dark:text-[#faf0e8]">
                      {stat.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <span>{error}</span>

            <button
              onClick={fetchOrders}
              className="shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Orders */}
        <div className="mt-10">
          <div className="mb-5 flex items-center gap-2">
            <Package className="h-5 w-5 text-[#a51d26] dark:text-red-400" />

            <h2 className="text-xl font-bold text-[#39251f] dark:text-[#faf0e8]">
              All Orders
            </h2>

            <span className="rounded-full bg-[#fbe8e5] px-3 py-1 text-xs font-semibold text-[#a51d26] dark:bg-red-950/50 dark:text-red-300">
              {orders.length}
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center gap-2 rounded-2xl border border-[#f0e5dc] bg-white text-[#806d64] dark:border-[#482323] dark:bg-[#241311] dark:text-gray-400">
              <LoaderCircle className="h-5 w-5 animate-spin" />
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e8d6ca] bg-white px-6 py-16 text-center dark:border-[#482323] dark:bg-[#241311]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff1e8] dark:bg-[#321a17]">
                <ShoppingBag className="h-8 w-8 text-[#a51d26] dark:text-red-400" />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-[#39251f] dark:text-[#faf0e8]">
                No orders yet
              </h3>

              <p className="mt-2 text-sm text-[#806d64] dark:text-gray-400">
                Customer orders will appear here when someone orders your
                menu items.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-[#f0e5dc] bg-white shadow-sm transition hover:shadow-md dark:border-[#482323] dark:bg-[#241311]"
                >
                  <div className="flex flex-col gap-5 p-5 sm:p-6">
                    {/* Order Header */}
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#a99a90] dark:text-gray-500">
                          Order ID
                        </p>

                        <p className="mt-1 break-all text-sm font-semibold text-[#39251f] dark:text-[#faf0e8]">
                          #{order._id}
                        </p>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                          statusStyles[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div className="h-px bg-[#f3eae3] dark:bg-[#482323]" />

                    {/* Item Information */}
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-[#fff1e8] dark:bg-[#321a17] sm:h-28 sm:w-32">
                        {order.itemImage ? (
                          <img
                            src={order.itemImage}
                            alt={order.itemName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <ShoppingBag className="h-9 w-9 text-[#d7b9a8] dark:text-[#a97868]" />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-center">
                        <p className="text-lg font-bold text-[#39251f] dark:text-[#faf0e8]">
                          {order.itemName}
                        </p>

                        <p className="mt-2 text-lg font-bold text-[#a51d26] dark:text-red-400">
                          ৳{order.price?.toLocaleString("en-BD")}
                        </p>

                        <p className="mt-2 text-xs text-[#a99a90] dark:text-gray-500">
                          Ordered on{" "}
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "Not available"}
                        </p>
                      </div>
                    </div>

                    {/* Customer and Delivery Details */}
                    <div className="grid grid-cols-1 gap-5 rounded-xl bg-[#fffaf5] p-4 dark:bg-[#1d100e] md:grid-cols-2">
                      <div>
                        <h3 className="mb-3 text-sm font-semibold text-[#39251f] dark:text-[#faf0e8]">
                          Customer Information
                        </h3>

                        <div className="space-y-3 text-sm text-[#806d64] dark:text-gray-400">
                          <p className="flex items-center gap-2">
                            <UserRound className="h-4 w-4 shrink-0 text-[#a51d26] dark:text-red-400" />
                            {order.customer?.name || "Customer"}
                          </p>

                          <p className="flex items-center gap-2 break-all">
                            <Mail className="h-4 w-4 shrink-0 text-[#a51d26] dark:text-red-400" />
                            {order.customer?.email || "Email unavailable"}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="mb-3 text-sm font-semibold text-[#39251f] dark:text-[#faf0e8]">
                          Delivery Information
                        </h3>

                        <div className="space-y-3 text-sm text-[#806d64] dark:text-gray-400">
                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 shrink-0 text-[#a51d26] dark:text-red-400" />
                            {formatDate(order.deliveryDate)}
                          </p>

                          <p className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a51d26] dark:text-red-400" />
                            <span>{order.deliveryAddress}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Customer Message */}
                    {order.message && (
                      <div className="flex items-start gap-3 rounded-xl border border-[#f0e5dc] p-4 dark:border-[#482323]">
                        <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#a51d26] dark:text-red-400" />

                        <div>
                          <p className="text-sm font-semibold text-[#39251f] dark:text-[#faf0e8]">
                            Customer Message
                          </p>

                          <p className="mt-1 text-sm leading-relaxed text-[#806d64] dark:text-gray-400">
                            {order.message}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Order Actions */}
                    {order.status === "pending" && (
                      <div className="flex flex-col gap-3 border-t border-[#f3eae3] pt-5 dark:border-[#482323] sm:flex-row sm:justify-end">
                        <button
                          onClick={() =>
                            updateOrderStatus(order._id, "reject")
                          }
                          disabled={processingId === order._id}
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          {processingId === order._id ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          Reject Order
                        </button>

                        <button
                          onClick={() =>
                            updateOrderStatus(order._id, "accept")
                          }
                          disabled={processingId === order._id}
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#a51d26] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#851720] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {processingId === order._id ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                          Accept Order
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}