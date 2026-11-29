"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import {
  LoaderCircle,
  Package,
  CalendarDays,
  MapPin,
  ArrowLeft,
  ShoppingBag,
  XCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface Order {
  _id: string;
  itemId: string;
  itemName: string;
  itemImage: string;
  price: number;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  createdAt: string;
  acceptedAt?: string;
  rejectedAt?: string;
  cancelledAt?: string;
}

export default function CustomerOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState("");
  const [message, setMessage] = useState("");

  // Redirect unauthorized users
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "customer") {
      router.replace("/dashboard");
    }
  }, [session, isPending, router]);

  // Fetch customer orders
  useEffect(() => {
    if (!session || session.user.role !== "customer") return;

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest("/api/orders/my");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load orders.");
        }

        setOrders(data.orders || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [session]);

  // Cancel pending order
  const handleCancelOrder = async (orderId: string) => {
    try {
      setCancellingOrderId(orderId);
      setError("");
      setMessage("");

      const response = await apiRequest(
        `/api/orders/${orderId}/cancel`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to cancel order.");
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: "cancelled",
                cancelledAt:
                  data.order?.cancelledAt || new Date().toISOString(),
              }
            : order
        )
      );

      setMessage("Your order has been cancelled successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setCancellingOrderId("");
    }
  };

  // Format date and time
  const formatDateTime = (date?: string) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Status styles
  const getStatusStyle = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300";
      case "accepted":
        return "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300";
      case "rejected":
        return "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
      case "cancelled":
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  // Horizontal order status timeline
  const OrderTimeline = ({ order }: { order: Order }) => {
    const isAccepted = order.status === "accepted";
    const isRejected = order.status === "rejected";
    const isCancelled = order.status === "cancelled";

    const isFinalStatus = isAccepted || isRejected || isCancelled;

    const finalTitle = isAccepted
      ? "Order Accepted"
      : isRejected
        ? "Order Rejected"
        : isCancelled
          ? "Order Cancelled"
          : "Waiting for Vendor";

    const finalDate = isAccepted
      ? order.acceptedAt
      : isRejected
        ? order.rejectedAt
        : isCancelled
          ? order.cancelledAt
          : undefined;

    const FinalIcon = isAccepted
      ? CheckCircle2
      : isRejected || isCancelled
        ? XCircle
        : Clock;

    const finalColor = isAccepted
      ? "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400"
      : isRejected
        ? "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
        : isCancelled
          ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
          : "bg-yellow-100 text-yellow-600 dark:bg-yellow-950 dark:text-yellow-400";

    return (
      <div className="mt-5 rounded-xl border border-orange-100 bg-orange-50 p-4 dark:border-[#482323] dark:bg-[#351a15]">
        <h3 className="mb-5 text-sm font-bold text-gray-900 dark:text-[#faf0e8]">
          Order Status Timeline
        </h3>

        <div className="flex items-start">
          {/* Order Placed */}
          <div className="flex min-w-0 flex-1 flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600 ring-4 ring-green-50 dark:bg-green-950 dark:text-green-400 dark:ring-[#351a15]">
              <Package size={19} />
            </div>

            <p className="mt-3 text-xs font-bold text-gray-900 dark:text-[#faf0e8] sm:text-sm">
              Order Placed
            </p>

            <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400 sm:text-xs">
              {formatDateTime(order.createdAt)}
            </p>
          </div>

          {/* Connecting Line */}
          <div
            className={`mt-5 h-0.5 flex-1 ${
              isFinalStatus
                ? isAccepted
                  ? "bg-green-500"
                  : isRejected
                    ? "bg-red-500"
                    : "bg-gray-400"
                : "bg-yellow-400"
            }`}
          />

          {/* Current Status */}
          <div className="flex min-w-0 flex-1 flex-col items-center text-center">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full ring-4 ring-orange-50 dark:ring-[#351a15] ${finalColor}`}
            >
              <FinalIcon size={19} />
            </div>

            <p className="mt-3 text-xs font-bold text-gray-900 dark:text-[#faf0e8] sm:text-sm">
              {finalTitle}
            </p>

            <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400 sm:text-xs">
              {finalDate
                ? formatDateTime(finalDate)
                : "Awaiting confirmation"}
            </p>
          </div>
        </div>
      </div>
    );
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50 transition-colors dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-red-600" />
      </main>
    );
  }

  if (!session || session.user.role !== "customer") {
    return null;
  }

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-12 text-gray-900 transition-colors dark:bg-[#170908] dark:text-[#faf0e8]">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/customer/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-gray-600 transition hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-100 p-3 text-red-600 dark:bg-red-950 dark:text-red-400">
              <ShoppingBag size={26} />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-[#faf0e8]">
                My Orders
              </h1>

              <p className="mt-1 text-gray-600 dark:text-gray-400">
                View and track all your pizza orders.
              </p>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {message && (
          <div className="mb-6 rounded-xl bg-green-100 p-4 text-green-700 dark:bg-green-950 dark:text-green-300">
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-xl bg-red-100 p-4 text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Order Count */}
        <div className="mb-6 rounded-xl border border-transparent bg-white p-5 shadow-sm dark:border-[#482323] dark:bg-[#241311]">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Total Orders
          </p>

          <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-[#faf0e8]">
            {orders.length}
          </p>
        </div>

        {/* Empty State */}
        {orders.length === 0 && (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm dark:border dark:border-[#482323] dark:bg-[#241311]">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-[#3b1c18] dark:text-orange-300">
              <Package size={32} />
            </div>

            <h2 className="text-xl font-bold text-gray-900 dark:text-[#faf0e8]">
              No Orders Yet
            </h2>

            <p className="mt-2 text-gray-500 dark:text-gray-400">
              You haven&apos;t placed any orders yet. Explore our menu and find
              your favorite pizza!
            </p>

            <Link
              href="/menu"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
            >
              Browse Menu
            </Link>
          </div>
        )}

        {/* Orders List */}
        {orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border border-transparent bg-white shadow-sm transition hover:shadow-md dark:border-[#482323] dark:bg-[#241311]"
              >
                <div className="grid gap-5 p-5 sm:grid-cols-[240px_1fr] sm:p-6">
                  {/* Pizza Image */}
                  <div className="h-56 overflow-hidden rounded-xl sm:h-full sm:min-h-[320px]">
                    <img
                      src={order.itemImage || "/images/Banner.jpeg"}
                      alt={order.itemName}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Order Information */}
                  <div className="flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-bold text-gray-900 dark:text-[#faf0e8]">
                            {order.itemName}
                          </h2>

                          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Order ID: {order._id}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <p className="mt-4 text-2xl font-bold text-red-600 dark:text-red-400">
                        ৳{order.price}
                      </p>

                      <div className="mt-4 grid gap-3 text-sm text-gray-600 dark:text-gray-400 sm:grid-cols-2">
                        <div className="flex items-start gap-2">
                          <CalendarDays
                            size={18}
                            className="shrink-0 text-red-500 dark:text-red-400"
                          />

                          <div>
                            <p className="font-medium text-gray-800 dark:text-gray-200">
                              Delivery Date
                            </p>

                            <p>
                              {new Date(
                                `${order.deliveryDate}T00:00:00`
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin
                            size={18}
                            className="shrink-0 text-red-500 dark:text-red-400"
                          />

                          <div>
                            <p className="font-medium text-gray-800 dark:text-gray-200">
                              Delivery Address
                            </p>

                            <p>{order.deliveryAddress}</p>
                          </div>
                        </div>
                      </div>

                      {order.message && (
                        <div className="mt-4 rounded-lg bg-orange-50 p-3 dark:bg-[#351a15]">
                          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            Additional Message
                          </p>

                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            {order.message}
                          </p>
                        </div>
                      )}

                      {/* Order Status Timeline */}
                      <OrderTimeline order={order} />
                    </div>

                    {/* Order Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4 dark:border-[#482323]">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Placed on {formatDateTime(order.createdAt)}
                      </p>

                      {order.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order._id)}
                          disabled={cancellingOrderId === order._id}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                        >
                          {cancellingOrderId === order._id ? (
                            <>
                              <LoaderCircle
                                size={16}
                                className="animate-spin"
                              />
                              Cancelling...
                            </>
                          ) : (
                            <>
                              <XCircle size={16} />
                              Cancel Order
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}