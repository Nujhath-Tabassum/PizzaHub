
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import {
  LoaderCircle,
  MapPin,
  CalendarDays,
  ArrowLeft,
} from "lucide-react";

interface MenuItem {
  _id: string;
  itemName: string;
  description: string;
  price: number;
  images: string[];
  location: string;
}

export default function NewOrderPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [itemId, setItemId] = useState("");

  // Get item ID from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setItemId(params.get("itemId") || "");
  }, []);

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

  // Fetch menu item
  useEffect(() => {
    if (!itemId || !session || session.user.role !== "customer") {
      setLoading(false);
      return;
    }

    const fetchItem = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(`/api/menu/${itemId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load menu item.");
        }

        setItem(data.item);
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

    fetchItem();
  }, [itemId, session]);

  // Place order
  const handleOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!item) return;

    // Save the form reference before the asynchronous request
    const form = e.currentTarget;

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const formData = new FormData(form);

      const orderData = {
        itemId: item._id,
        deliveryDate: formData.get("deliveryDate") as string,
        deliveryAddress: formData.get("deliveryAddress") as string,
        message: formData.get("message") as string,
      };

      const response = await apiRequest("/api/orders", {
        method: "POST",
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to place your order.");
      }

      setSuccess("Your order has been placed successfully!");

      // Reset using the saved form reference
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Authentication loading state
  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50">
        <LoaderCircle className="h-8 w-8 animate-spin text-red-600" />
      </main>
    );
  }

  if (!session || session.user.role !== "customer") {
    return null;
  }

  // Menu item loading state
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50">
        <LoaderCircle className="h-8 w-8 animate-spin text-red-600" />
      </main>
    );
  }

  // Missing item ID
  if (!itemId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50 px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800">
            Invalid Menu Item
          </h1>

          <p className="mt-2 text-gray-600">
            No menu item was selected for this order.
          </p>

          <button
            onClick={() => router.push("/menu")}
            className="mt-5 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
          >
            Browse Menu
          </button>
        </div>
      </main>
    );
  }

  // Menu item not found
  if (!item) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50 px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800">
            Menu Item Not Found
          </h1>

          <p className="mt-2 text-gray-600">
            {error || "This menu item may no longer be available."}
          </p>

          <button
            onClick={() => router.push("/menu")}
            className="mt-5 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
          >
            Browse Menu
          </button>
        </div>
      </main>
    );
  }

  // Today's date in local time
  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-gray-600 transition hover:text-red-600"
        >
          <ArrowLeft size={18} />
          Back to Details
        </button>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Menu Item Summary */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-lg">
            <img
              src={item.images?.[0] || "/images/Banner.jpeg"}
              alt={item.itemName}
              className="h-72 w-full object-cover"
            />

            <div className="space-y-4 p-6">
              <h1 className="text-2xl font-bold text-gray-900">
                {item.itemName}
              </h1>

              <p className="text-gray-600">
                {item.description}
              </p>

              <div className="flex items-center gap-2 text-gray-500">
                <MapPin size={18} />
                {item.location}
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-500">
                  Item Price
                </p>

                <p className="text-3xl font-bold text-red-600">
                  ৳{item.price}
                </p>
              </div>
            </div>
          </div>

          {/* Order Form */}
          <div className="rounded-2xl bg-white p-6 shadow-lg sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Place Your Order
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Provide your delivery information below.
            </p>

            {error && (
              <p className="mt-5 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {success && (
              <div className="mt-5 rounded-lg bg-green-100 p-3 text-sm text-green-700">
                {success}

                <button
                  type="button"
                  onClick={() => router.push("/customer/orders")}
                  className="mt-2 block font-semibold underline"
                >
                  View My Orders
                </button>
              </div>
            )}

            <form onSubmit={handleOrder} className="mt-6 space-y-5">
              {/* Delivery Date */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <CalendarDays size={18} />
                  Delivery Date
                </label>

                <input
                  type="date"
                  name="deliveryDate"
                  min={minDate}
                  required
                  className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              {/* Delivery Address */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Delivery Address
                </label>

                <textarea
                  name="deliveryAddress"
                  required
                  rows={3}
                  maxLength={300}
                  placeholder="Enter your complete delivery address"
                  className="w-full resize-none rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              {/* Optional Message */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Additional Message (Optional)
                </label>

                <textarea
                  name="message"
                  rows={3}
                  maxLength={500}
                  placeholder="Any special instructions?"
                  className="w-full resize-none rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              {/* Total Amount */}
              <div className="flex items-center justify-between border-t pt-4">
                <span className="font-medium text-gray-700">
                  Total Amount
                </span>

                <span className="text-2xl font-bold text-red-600">
                  ৳{item.price}
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || !!success}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 p-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={20} className="animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  "Confirm Order"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}