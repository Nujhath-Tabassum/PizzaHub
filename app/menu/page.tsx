"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Pizza,
  LoaderCircle,
  ArrowUpDown,
  Heart,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type MenuItem = {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images?: string[];
};

const categories = [
  "All Categories",
  "Classic Pizzas",
  "Vegetarian",
  "Meat Lovers",
  "Specialty Pizzas",
  "Sides & Appetizers",
  "Drinks & Desserts",
];

export default function MenuPage() {
  const { data: session, isPending } = authClient.useSession();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Wishlist states
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState<string | null>(
    null
  );
  const [wishlistError, setWishlistError] = useState("");

  // Fetch menu items
  useEffect(() => {
    const controller = new AbortController();

    const fetchMenu = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: "12",
        });

        if (search.trim()) params.set("search", search.trim());

        if (category !== "All Categories") {
          params.set("category", category);
        }

        if (location.trim()) {
          params.set("location", location.trim());
        }

        if (sort) params.set("sort", sort);

        const response = await fetch(
          `${API_URL}/api/menu?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load menu items.");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.message || "Something went wrong.");
        }

        setItems(data.items);
        setTotalPages(data.totalPages);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchMenu, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, location, sort, page]);

  // Fetch customer's wishlist
  useEffect(() => {
    if (isPending) return;

    if (session?.user.role !== "customer") {
      setWishlistIds([]);
      return;
    }

    const controller = new AbortController();

    const fetchWishlist = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          throw new Error("Unable to authenticate wishlist request.");
        }

        const response = await fetch(`${API_URL}/api/wishlist`, {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load wishlist."
          );
        }

        setWishlistIds(
          result.items.map((item: MenuItem) => item._id)
        );
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          console.error("Wishlist Error:", err);
        }
      }
    };

    fetchWishlist();

    return () => controller.abort();
  }, [session, isPending]);

  // Add or remove wishlist item
  const toggleWishlist = async (itemId: string) => {
    if (wishlistLoading) return;

    setWishlistLoading(itemId);
    setWishlistError("");

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Unable to authenticate. Please sign in again.");
      }

      const isSaved = wishlistIds.includes(itemId);

      const response = await fetch(
        `${API_URL}/api/wishlist/${itemId}`,
        {
          method: isSaved ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update wishlist."
        );
      }

      setWishlistIds((current) =>
        isSaved
          ? current.filter((id) => id !== itemId)
          : [...current, itemId]
      );
    } catch (err) {
      setWishlistError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setWishlistLoading(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("All Categories");
    setLocation("");
    setSort("");
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[#fffaf3] text-[#321c1b] dark:bg-[#170908] dark:text-[#faf0e8]">
      {/* Page Header */}
      <section className="bg-[#4a171b] px-6 py-16 text-center text-white dark:bg-[#260e0e]">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-orange-300">
          Freshly made, just for you
        </p>

        <h1 className="text-4xl font-bold sm:text-5xl">
          Explore Our Menu
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
          Discover delicious pizzas made with quality ingredients and
          flavors worth coming back for.
        </p>
      </section>

      {/* Menu Content */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        {/* Filters */}
        <div className="mb-10 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-[#482323] dark:bg-[#241211]">
          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal
              size={19}
              className="text-[#a52b2b] dark:text-orange-400"
            />
            <h2 className="font-semibold">Find Your Favorite</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search pizzas..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="h-12 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm text-[#321c1b] outline-none transition placeholder:text-gray-400 focus:border-[#a52b2b] dark:border-[#593030] dark:bg-[#170d0c] dark:text-[#faf0e8] dark:focus:border-orange-400"
              />
            </div>

            {/* Category */}
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="h-12 rounded-lg border border-gray-200 bg-white px-3 text-sm text-[#321c1b] outline-none focus:border-[#a52b2b] dark:border-[#593030] dark:bg-[#170d0c] dark:text-[#faf0e8] dark:focus:border-orange-400"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {/* Location */}
            <div className="relative">
              <MapPin
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Filter by location"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                className="h-12 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm text-[#321c1b] outline-none focus:border-[#a52b2b] dark:border-[#593030] dark:bg-[#170d0c] dark:text-[#faf0e8] dark:focus:border-orange-400"
              />
            </div>

            {/* Sorting */}
            <div className="relative">
              <ArrowUpDown
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="h-12 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm text-[#321c1b] outline-none focus:border-[#a52b2b] dark:border-[#593030] dark:bg-[#170d0c] dark:text-[#faf0e8] dark:focus:border-orange-400"
              >
                <option value="">Newest First</option>
                <option value="price-asc">
                  Price: Low to High
                </option>
                <option value="price-desc">
                  Price: High to Low
                </option>
              </select>
            </div>
          </div>

          <button
            onClick={resetFilters}
            className="mt-4 text-sm font-semibold text-[#a52b2b] hover:underline dark:text-orange-400"
          >
            Clear filters
          </button>
        </div>

        {/* Results Heading */}
        <div className="mb-7 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Our Pizzas</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Discover something delicious.
            </p>
          </div>

          <Pizza
            size={30}
            className="text-[#a52b2b] dark:text-orange-400"
          />
        </div>

        {/* Wishlist Error */}
        {wishlistError && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {wishlistError}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              className="animate-spin text-[#a52b2b] dark:text-orange-400"
              size={35}
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/40">
            <p className="font-semibold text-red-700 dark:text-red-300">
              {error}
            </p>
            <button
              onClick={resetFilters}
              className="mt-3 text-sm font-semibold text-red-700 underline dark:text-red-300"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-orange-200 bg-white px-6 py-16 text-center dark:border-[#593030] dark:bg-[#241211]">
            <Pizza
              size={45}
              className="mx-auto text-orange-300 dark:text-orange-500"
            />

            <h3 className="mt-5 text-xl font-bold">
              No menu items found
            </h3>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              There are no available items matching your search right now.
            </p>

            <button
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-[#a52b2b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#811f24]"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Menu Cards */}
        {!loading && !error && items.length > 0 && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const isSaved = wishlistIds.includes(item._id);
              const isUpdating = wishlistLoading === item._id;

              return (
                <article
                  key={item._id}
                  className="group overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-[#482323] dark:bg-[#241211]"
                >
                  <div className="relative h-56 overflow-hidden bg-orange-50 dark:bg-[#321817]">
                    {item.images?.[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.itemName}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Pizza
                          size={55}
                          className="text-orange-200 dark:text-orange-700"
                        />
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#a52b2b] shadow-sm dark:bg-[#170908] dark:text-orange-300">
                      {item.category}
                    </span>

                    {/* Wishlist Button */}
                    {!isPending &&
                      session?.user.role === "customer" && (
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item._id)}
                          disabled={wishlistLoading !== null}
                          aria-label={
                            isSaved
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          title={
                            isSaved
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#170908]"
                        >
                          {isUpdating ? (
                            <LoaderCircle
                              size={20}
                              className="animate-spin text-[#a52b2b]"
                            />
                          ) : (
                            <Heart
                              size={21}
                              className={
                                isSaved
                                  ? "fill-red-600 text-red-600"
                                  : "text-gray-500 hover:text-red-600"
                              }
                            />
                          )}
                        </button>
                      )}
                  </div>

                  <div className="p-5">
                    <h3 className="text-xl font-bold">
                      {item.itemName}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500 dark:text-gray-400">
                      {item.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                          Price
                        </p>
                        <p className="text-xl font-bold text-[#a52b2b] dark:text-orange-400">
                          ৳{item.price}
                        </p>
                      </div>

                      <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <MapPin size={14} />
                        {item.location}
                      </span>
                    </div>

                    <Link
                      href={`/menu/${item._id}`}
                      className="mt-5 block rounded-lg bg-[#a52b2b] py-3 text-center text-sm font-semibold text-white transition hover:bg-[#811f24]"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-5">
            <button
              disabled={page === 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-orange-200 px-4 py-2 text-sm font-semibold transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#593030] dark:hover:bg-[#321817]"
            >
              Previous
            </button>

            <span className="text-sm text-gray-600 dark:text-gray-400">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page === totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-orange-200 px-4 py-2 text-sm font-semibold transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#593030] dark:hover:bg-[#321817]"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
}