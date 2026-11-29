
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  LoaderCircle,
  Pizza,
  MapPin,
  RefreshCw,
  Eye,
  EyeOff,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

interface MenuItem {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected" | "inactive";
  isAvailable: boolean;
  createdAt: string;
}

export default function VendorMenuPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/api/menu/vendor");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load menu items.");
      }

      setItems(result.items || []);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
      return;
    }

    if (!isPending && session && session.user.role !== "vendor") {
      router.replace("/");
      return;
    }

    if (!isPending && session?.user.role === "vendor") {
      fetchItems();
    }
  }, [isPending, session, router, fetchItems]);

  const handleAvailability = async (item: MenuItem) => {
    try {
      setProcessingId(item._id);

      const response = await apiRequest(
        `/api/menu/vendor/${item._id}/availability`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isAvailable: !item.isAvailable,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update availability.");
      }

      await fetchItems();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update availability."
      );
    } finally {
      setProcessingId("");
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this menu item? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const response = await apiRequest(`/api/menu/vendor/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete menu item.");
      }

      setItems((current) => current.filter((item) => item._id !== id));
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete menu item."
      );
    } finally {
      setDeletingId("");
    }
  };

  const getStatusStyle = (status: MenuItem["status"]) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-300";
      case "rejected":
        return "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300";
      case "pending":
        return "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffaf5] dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#c62828]" />
      </div>
    );
  }

  if (!session || session.user.role !== "vendor") {
    return null;
  }

  const pendingCount = items.filter(
    (item) => item.status === "pending"
  ).length;

  const approvedCount = items.filter(
    (item) => item.status === "approved"
  ).length;

  const activeCount = items.filter(
    (item) => item.isAvailable
  ).length;

  return (
    <main className="min-h-screen bg-[#fffaf5] px-5 py-10 text-[#29201e] dark:bg-[#170908] dark:text-[#faf0e8] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#c62828] dark:text-red-400">
              Vendor Dashboard
            </p>

            <h1 className="text-3xl font-bold text-[#351c1c] dark:text-[#faf0e8] sm:text-4xl">
              My Menu Items
            </h1>

            <p className="mt-2 text-[#806d64] dark:text-gray-400">
              Manage your restaurant&apos;s menu items and availability.
            </p>
          </div>

          <Link
            href="/vendor/menu/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c62828] px-5 py-3 font-semibold text-white shadow-md transition hover:bg-[#a51d26]"
          >
            <Plus size={19} />
            Add Menu Item
          </Link>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#f0e2d9] bg-white p-5 shadow-sm dark:border-[#482323] dark:bg-[#241311]">
            <p className="text-sm text-[#806d64] dark:text-gray-400">
              Total Items
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[#351c1c] dark:text-[#faf0e8]">
              {items.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#f0e2d9] bg-white p-5 shadow-sm dark:border-[#482323] dark:bg-[#241311]">
            <p className="text-sm text-[#806d64] dark:text-gray-400">
              Approved Items
            </p>
            <h2 className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">
              {approvedCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#f0e2d9] bg-white p-5 shadow-sm dark:border-[#482323] dark:bg-[#241311]">
            <p className="text-sm text-[#806d64] dark:text-gray-400">
              Pending Approval
            </p>
            <h2 className="mt-2 text-3xl font-bold text-amber-600 dark:text-amber-400">
              {pendingCount}
            </h2>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#351c1c] dark:text-[#faf0e8]">
              Your Items
            </h2>
            <p className="mt-1 text-sm text-[#806d64] dark:text-gray-400">
              {activeCount} available out of {items.length} items
            </p>
          </div>

          <button
            onClick={fetchItems}
            className="inline-flex items-center gap-2 rounded-lg border border-[#eadbd2] bg-white px-4 py-2 text-sm font-medium text-[#654b43] transition hover:bg-[#fff0e8] dark:border-[#482323] dark:bg-[#241311] dark:text-gray-300 dark:hover:bg-[#351c1c]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            <p>{error}</p>
            <button
              onClick={() => setError("")}
              className="font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#e5cfc4] bg-white px-6 py-16 text-center dark:border-[#482323] dark:bg-[#241311]">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#fff0e8] dark:bg-[#351c1c]">
              <Pizza className="h-8 w-8 text-[#c62828] dark:text-red-400" />
            </div>

            <h3 className="text-xl font-bold text-[#351c1c] dark:text-[#faf0e8]">
              No menu items yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-[#806d64] dark:text-gray-400">
              Start building your restaurant menu by adding your first pizza
              or food item.
            </p>

            <Link
              href="/vendor/menu/add"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c62828] px-5 py-3 font-semibold text-white transition hover:bg-[#a51d26]"
            >
              <Plus size={18} />
              Add Your First Item
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-2xl border border-[#f0e2d9] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-[#482323] dark:bg-[#241311]"
              >
                <div className="relative h-52 bg-[#fff0e8] dark:bg-[#351c1c]">
                  {item.images?.[0] ? (
                    <img
                      src={item.images[0]}
                      alt={item.itemName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Pizza className="h-14 w-14 text-[#d7a69a] dark:text-[#a56b60]" />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#351c1c] dark:text-[#faf0e8]">
                        {item.itemName}
                      </h3>
                      <p className="mt-1 text-sm text-[#947d73] dark:text-gray-400">
                        {item.category}
                      </p>
                    </div>

                    <p className="whitespace-nowrap text-lg font-bold text-[#c62828] dark:text-red-400">
                      ৳{item.price}
                    </p>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#806d64] dark:text-gray-400">
                    {item.description}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-sm text-[#806d64] dark:text-gray-400">
                    <MapPin size={15} />
                    <span>{item.location}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#f2e8e2] pt-4 dark:border-[#482323]">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.isAvailable
                          ? "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-300"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                      }`}
                    >
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </span>

                    <button
                      onClick={() => handleAvailability(item)}
                      disabled={processingId === item._id}
                      title={
                        item.isAvailable
                          ? "Deactivate item"
                          : "Activate item"
                      }
                      className="rounded-lg p-2 text-[#806d64] transition hover:bg-[#fff0e8] hover:text-[#c62828] disabled:opacity-50 dark:text-gray-400 dark:hover:bg-[#351c1c] dark:hover:text-red-400"
                    >
                      {processingId === item._id ? (
                        <LoaderCircle size={18} className="animate-spin" />
                      ) : item.isAvailable ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() =>
                        router.push(`/vendor/menu/edit/${item._id}`)
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#eadbd2] py-2.5 text-sm font-semibold text-[#654b43] transition hover:bg-[#fff0e8] dark:border-[#482323] dark:text-gray-300 dark:hover:bg-[#351c1c]"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(item._id)}
                      disabled={deletingId === item._id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      {deletingId === item._id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Delete
                    </button>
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
