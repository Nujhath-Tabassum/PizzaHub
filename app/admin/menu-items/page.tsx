"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LoaderCircle,
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  EyeOff,
  UtensilsCrossed,
  RefreshCw,
  ClipboardList,
  Clock3,
  BadgeCheck,
  Ban,
  MapPin,
  Tag,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

interface MenuItem {
  _id: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected";
  isAvailable: boolean;
  createdAt: string;
}

export default function AdminMenuItemsPage() {
  const router = useRouter();
  const session = authClient.useSession();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const role = (session.data?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (!session.isPending && !session.data) {
      router.replace("/login");
    } else if (!session.isPending && role && role !== "admin") {
      router.replace("/dashboard");
    }
  }, [session.isPending, session.data, role, router]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/api/admin/menu-items");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load menu items.");
      }

      setItems(data.items || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!session.isPending && role === "admin") {
      fetchItems();
    }
  }, [session.isPending, role]);

  const updateItem = async (
    id: string,
    endpoint: string,
    body?: object
  ) => {
    try {
      setActionId(id);
      setMessage("");
      setError("");

      const response = await apiRequest(endpoint, {
        method: "PATCH",
        ...(body ? { body: JSON.stringify(body) } : {}),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update menu item.");
      }

      setMessage(data.message || "Menu item updated successfully.");
      await fetchItems();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setActionId("");
    }
  };

  const deleteItem = async (id: string) => {
    try {
      setActionId(id);
      setMessage("");
      setError("");

      const response = await apiRequest(
        `/api/admin/menu-items/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete menu item.");
      }

      setMessage("Menu item deleted successfully.");
      await fetchItems();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setActionId("");
    }
  };

  const filteredItems = items.filter((item) => {
    const searchTerm = search.toLowerCase();

    const matchesSearch =
      item.itemName?.toLowerCase().includes(searchTerm) ||
      item.category?.toLowerCase().includes(searchTerm) ||
      item.location?.toLowerCase().includes(searchTerm);

    const matchesFilter =
      filter === "all" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const stats = [
    {
      label: "Total Items",
      value: items.length,
      icon: ClipboardList,
      color: "text-gray-800 dark:text-[#faf0e8]",
      bg: "bg-gray-100 dark:bg-[#322220]",
    },
    {
      label: "Pending Review",
      value: items.filter((item) => item.status === "pending").length,
      icon: Clock3,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950/40",
    },
    {
      label: "Approved",
      value: items.filter((item) => item.status === "approved").length,
      icon: BadgeCheck,
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-50 dark:bg-green-950/40",
    },
    {
      label: "Rejected",
      value: items.filter((item) => item.status === "rejected").length,
      icon: Ban,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-50 dark:bg-red-950/40",
    },
  ];

  if (session.isPending || (role === "admin" && loading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffaf5] dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#a51d26]" />
      </div>
    );
  }

  if (!session.data || role !== "admin") {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] px-5 py-8 text-[#29201e] transition-colors dark:bg-[#170908] dark:text-[#faf0e8] sm:px-8 lg:px-10 xl:px-12">
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#a51d26]" />
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a51d26] dark:text-[#ffaaa5]">
                Administration
              </p>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-[#faf0e8] sm:text-4xl">
              Manage Menu Items
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-[#b0a19a] sm:text-base">
              Review vendor submissions and manage your platform&apos;s menu.
            </p>
          </div>

          <button
            onClick={fetchItems}
            disabled={loading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-[#a51d26] hover:text-[#a51d26] disabled:opacity-50 dark:border-[#ffffff1f] dark:bg-[#231412] dark:text-[#d6c5bd] dark:hover:text-[#ffaaa5] sm:self-center"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {message && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <XCircle size={18} />
            {error}
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-[#ffffff1f] dark:bg-[#231412] sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500 dark:text-[#b0a19a]">
                    {stat.label}
                  </p>

                  <div className={`rounded-xl p-3 ${stat.bg}`}>
                    <Icon size={21} className={stat.color} />
                  </div>
                </div>

                <p className={`mt-4 text-3xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mb-7 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm dark:border-[#ffffff1f] dark:bg-[#231412] sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#b0a19a]"
                size={19}
              />

              <input
                type="text"
                placeholder="Search by item name, category or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-[#fffdfb] py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#a51d26] focus:ring-2 focus:ring-[#a51d26]/10 dark:border-[#ffffff1f] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-[#8f817b]"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-[#fffdfb] px-4 py-3.5 text-sm font-medium text-gray-700 outline-none transition focus:border-[#a51d26] dark:border-[#ffffff1f] dark:bg-[#170908] dark:text-[#faf0e8] lg:w-52"
            >
              <option value="all">All Items</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4 dark:border-[#ffffff1f]">
            <p className="text-sm text-gray-500 dark:text-[#b0a19a]">
              Showing{" "}
              <span className="font-semibold text-gray-800 dark:text-[#faf0e8]">
                {filteredItems.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-800 dark:text-[#faf0e8]">
                {items.length}
              </span>{" "}
              menu items
            </p>

            {(search || filter !== "all") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="text-sm font-semibold text-[#a51d26] transition hover:text-[#81151c] dark:text-[#ffaaa5] dark:hover:text-[#ffc3bd]"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-orange-100 bg-white px-6 py-16 text-center shadow-sm dark:border-[#ffffff1f] dark:bg-[#231412]">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#fff1ed] dark:bg-[#402624]">
              <UtensilsCrossed className="text-[#a51d26] dark:text-[#ffaaa5]" size={34} />
            </div>

            <h2 className="text-xl font-bold text-gray-900 dark:text-[#faf0e8]">
              {items.length === 0
                ? "No menu items yet"
                : "No matching menu items"}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-[#b0a19a]">
              {items.length === 0
                ? "Menu items submitted by vendors will appear here when they are added."
                : "We couldn't find any items matching your search or selected filter. Try adjusting your filters."}
            </p>

            {(search || filter !== "all") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-5 rounded-xl bg-[#a51d26] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#871820]"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3">
            {filteredItems.map((item) => (
              <div
                key={item._id}
                className="group overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-[#ffffff1f] dark:bg-[#231412]"
              >
                <div className="relative h-52 overflow-hidden bg-orange-50 dark:bg-[#322220]">
                  {item.images?.[0] ? (
                    <img
                      src={item.images[0]}
                      alt={item.itemName}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <UtensilsCrossed
                        size={48}
                        className="text-orange-200 dark:text-[#80665d]"
                      />
                    </div>
                  )}

                  <span
                    className={`absolute right-4 top-4 rounded-full px-3.5 py-1.5 text-xs font-bold capitalize shadow-sm ${
                      item.status === "approved"
                        ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                        : item.status === "rejected"
                          ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                    }`}
                  >
                    {item.status}
                  </span>

                  {!item.isAvailable && (
                    <span className="absolute bottom-4 left-4 rounded-full bg-gray-900/75 px-3 py-1.5 text-xs font-semibold text-white">
                      Currently unavailable
                    </span>
                  )}
                </div>

                <div className="p-5 sm:p-6">
                  <div className="mb-5">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a51d26] dark:text-[#ffaaa5]">
                      <Tag size={13} />
                      {item.category}
                    </div>

                    <h2 className="text-xl font-bold text-gray-900 dark:text-[#faf0e8]">
                      {item.itemName}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500 dark:text-[#b0a19a]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mb-5 space-y-3 rounded-xl bg-[#fffaf5] p-4 dark:bg-[#170908]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-gray-500 dark:text-[#b0a19a]">
                        Price
                      </span>
                      <span className="text-lg font-bold text-[#a51d26] dark:text-[#ffaaa5]">
                        ৳{Number(item.price).toLocaleString("en-BD")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm text-gray-500 dark:text-[#b0a19a]">
                        <MapPin size={15} />
                        Location
                      </span>
                      <span className="text-right text-sm font-medium text-gray-800 dark:text-[#faf0e8]">
                        {item.location || "Not specified"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-gray-500 dark:text-[#b0a19a]">
                        Availability
                      </span>
                      <span
                        className={`text-sm font-semibold ${
                          item.isAvailable
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </div>
                  </div>

                  {item.status === "pending" && (
                    <div className="mb-3 grid grid-cols-2 gap-3">
                      <button
                        disabled={actionId === item._id}
                        onClick={() =>
                          updateItem(
                            item._id,
                            `/api/admin/menu-items/${item._id}/status`,
                            { status: "approved" }
                          )
                        }
                        className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle size={16} />
                        Approve
                      </button>

                      <button
                        disabled={actionId === item._id}
                        onClick={() =>
                          updateItem(
                            item._id,
                            `/api/admin/menu-items/${item._id}/status`,
                            { status: "rejected" }
                          )
                        }
                        className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      disabled={actionId === item._id}
                      onClick={() =>
                        updateItem(
                          item._id,
                          `/api/admin/menu-items/${item._id}/availability`,
                          { isAvailable: !item.isAvailable }
                        )
                      }
                      className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#a51d26] hover:bg-[#fff8f5] hover:text-[#a51d26] disabled:opacity-50 dark:border-[#ffffff1f] dark:text-[#d6c5bd] dark:hover:bg-[#402624] dark:hover:text-[#ffaaa5]"
                    >
                      {item.isAvailable ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                      {item.isAvailable ? "Disable" : "Enable"}
                    </button>

                    <button
                      disabled={actionId === item._id}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Are you sure you want to delete "${item.itemName}"?`
                          )
                        ) {
                          deleteItem(item._id);
                        }
                      }}
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>

                  {actionId === item._id && (
                    <p className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-gray-500 dark:text-[#b0a19a]">
                      <LoaderCircle size={14} className="animate-spin" />
                      Updating menu item...
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}