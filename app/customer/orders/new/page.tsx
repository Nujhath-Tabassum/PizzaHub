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
  Plus,
  MapPinned,
} from "lucide-react";

interface MenuItem {
  _id: string;
  itemName: string;
  description: string;
  price: number;
  images: string[];
  location: string;
}

interface SavedAddress {
  _id: string;
  label: string;
  address: string;
  isDefault: boolean;
}

export default function NewOrderPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [itemId, setItemId] = useState("");

  const [useCustomAddress, setUseCustomAddress] = useState(false);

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
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [itemId, session]);

  // Fetch saved addresses
  useEffect(() => {
    if (!session || session.user.role !== "customer") return;

    const fetchAddresses = async () => {
      try {
        setLoadingAddresses(true);

        const response = await apiRequest("/api/orders/addresses");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load saved addresses.");
        }

        const savedAddresses: SavedAddress[] = data.addresses || [];

        setAddresses(savedAddresses);

        const defaultAddress = savedAddresses.find(
          (address) => address.isDefault
        );

        if (defaultAddress) {
          setSelectedAddress(defaultAddress._id);
        } else if (savedAddresses.length > 0) {
          setSelectedAddress(savedAddresses[0]._id);
        } else {
          setUseCustomAddress(true);
        }
      } catch (err) {
        console.error("Fetch Addresses Error:", err);
        setUseCustomAddress(true);
      } finally {
        setLoadingAddresses(false);
      }
    };

    fetchAddresses();
  }, [session]);

  // Place order
  const handleOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!item) return;

    const form = e.currentTarget;

    setError("");
    setSuccess("");

    const selectedSavedAddress = addresses.find(
      (address) => address._id === selectedAddress
    );

    const deliveryAddress = useCustomAddress
      ? (new FormData(form).get("deliveryAddress") as string)
      : selectedSavedAddress?.address;

    if (!deliveryAddress?.trim()) {
      setError("Please select or enter a delivery address.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData(form);

      const orderData = {
        itemId: item._id,
        deliveryDate: formData.get("deliveryDate") as string,
        deliveryAddress,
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
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Authentication loading state
  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50 transition-colors dark:bg-[#170908]">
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
      <main className="flex min-h-screen items-center justify-center bg-orange-50 transition-colors dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-red-600" />
      </main>
    );
  }

  // Missing item ID
  if (!itemId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50 px-4 transition-colors dark:bg-[#170908]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-[#faf0e8]">
            Invalid Menu Item
          </h1>

          <p className="mt-2 text-gray-600 dark:text-gray-400">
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
      <main className="flex min-h-screen items-center justify-center bg-orange-50 px-4 transition-colors dark:bg-[#170908]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-[#faf0e8]">
            Menu Item Not Found
          </h1>

          <p className="mt-2 text-gray-600 dark:text-gray-400">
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
    <main className="min-h-screen bg-orange-50 px-4 py-12 text-gray-900 transition-colors dark:bg-[#170908] dark:text-[#faf0e8]">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-gray-600 transition hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
        >
          <ArrowLeft size={18} />
          Back to Details
        </button>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Menu Item Summary */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-lg dark:bg-[#241311]">
            <img
              src={item.images?.[0] || "/images/Banner.jpeg"}
              alt={item.itemName}
              className="h-72 w-full object-cover"
            />

            <div className="space-y-4 p-6">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-[#faf0e8]">
                {item.itemName}
              </h1>

              <p className="text-gray-600 dark:text-gray-400">
                {item.description}
              </p>

              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <MapPin size={18} />
                {item.location}
              </div>

              <div className="border-t border-gray-200 pt-4 dark:border-[#482323]">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Item Price
                </p>

                <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                  ৳{item.price}
                </p>
              </div>
            </div>
          </div>

          {/* Order Form */}
          <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-[#241311] sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-[#faf0e8]">
              Place Your Order
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Provide your delivery information below.
            </p>

            {error && (
              <p className="mt-5 rounded-lg bg-red-100 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                {error}
              </p>
            )}

            {success && (
              <div className="mt-5 rounded-lg bg-green-100 p-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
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
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <CalendarDays size={18} />
                  Delivery Date
                </label>

                <input
                  type="date"
                  name="deliveryDate"
                  min={minDate}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#65403a] dark:bg-[#170908] dark:text-[#faf0e8] dark:focus:border-red-400 dark:focus:ring-red-950"
                />
              </div>

              {/* Saved Delivery Addresses */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <MapPin size={18} />
                    Delivery Address
                  </label>

                  <button
                    type="button"
                    onClick={() => router.push("/customer/addresses")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400"
                  >
                    <Plus size={14} />
                    Manage Addresses
                  </button>
                </div>

                {loadingAddresses ? (
                  <div className="flex items-center gap-2 rounded-lg border border-gray-300 p-3 text-sm text-gray-500 dark:border-[#65403a] dark:text-gray-400">
                    <LoaderCircle size={17} className="animate-spin" />
                    Loading saved addresses...
                  </div>
                ) : (
                  <>
                    {addresses.length > 0 && (
                      <div className="space-y-3">
                        <select
                          value={useCustomAddress ? "custom" : selectedAddress}
                          onChange={(e) => {
                            if (e.target.value === "custom") {
                              setUseCustomAddress(true);
                            } else {
                              setUseCustomAddress(false);
                              setSelectedAddress(e.target.value);
                            }
                          }}
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#65403a] dark:bg-[#170908] dark:text-[#faf0e8]"
                        >
                          {addresses.map((savedAddress) => (
                            <option
                              key={savedAddress._id}
                              value={savedAddress._id}
                            >
                              {savedAddress.label}
                              {savedAddress.isDefault ? " (Default)" : ""}
                            </option>
                          ))}

                          <option value="custom">
                            Enter a different address
                          </option>
                        </select>

                        {!useCustomAddress && (
                          <div className="flex gap-3 rounded-lg bg-orange-50 p-4 dark:bg-[#3b211d]">
                            <MapPinned
                              size={19}
                              className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
                            />

                            <p className="text-sm leading-6 text-gray-700 dark:text-gray-300">
                              {
                                addresses.find(
                                  (address) =>
                                    address._id === selectedAddress
                                )?.address
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {(useCustomAddress || addresses.length === 0) && (
                      <textarea
                        name="deliveryAddress"
                        required
                        rows={3}
                        maxLength={300}
                        placeholder="Enter your complete delivery address"
                        className="mt-5 w-full resize-none rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#65403a] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-gray-500"
                      />
                    )}

                    {addresses.length === 0 && (
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        You don't have any saved addresses yet. You can enter
                        one above or{" "}
                        <button
                          type="button"
                          onClick={() => router.push("/customer/addresses")}
                          className="font-semibold text-red-600 underline dark:text-red-400"
                        >
                          save an address
                        </button>
                        .
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Optional Message */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Additional Message (Optional)
                </label>

                <textarea
                  name="message"
                  rows={3}
                  maxLength={500}
                  placeholder="Any special instructions?"
                  className="w-full resize-none rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#65403a] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-gray-500"
                />
              </div>

              {/* Total Amount */}
              <div className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-[#482323]">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Total Amount
                </span>

                <span className="text-2xl font-bold text-red-600 dark:text-red-400">
                  ৳{item.price}
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={
                  submitting ||
                  !!success ||
                  loadingAddresses ||
                  (!useCustomAddress &&
                    addresses.length > 0 &&
                    !selectedAddress)
                }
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