"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
  PackageOpen,
  MapPin,
} from "lucide-react";

interface MenuItem {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CustomerWishlist() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await authClient.token();

      if (!data?.token) {
        throw new Error("Authentication required. Please log in again.");
      }

      const response = await fetch(`${API_URL}/api/wishlist`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load your wishlist.");
      }

      setItems(result.items || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your wishlist."
      );
    } finally {
      setLoading(false);
    }
  }, []);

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

    fetchWishlist();
  }, [session, isPending, router, fetchWishlist]);

  const removeFromWishlist = async (itemId: string) => {
    try {
      setRemovingId(itemId);

      const { data } = await authClient.token();

      if (!data?.token) {
        throw new Error("Authentication required. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/api/wishlist/${itemId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to remove item.");
      }

      setItems((currentItems) =>
        currentItems.filter((item) => item._id !== itemId)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove item from wishlist."
      );
    } finally {
      setRemovingId(null);
    }
  };

  if (isPending || !session || session.user.role !== "customer") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fffaf5] transition-colors dark:bg-[#170908]">
        <LoaderCircle className="animate-spin text-[#a51d26]" size={35} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] text-[#392b27] transition-colors dark:bg-[#170908] dark:text-[#faf0e8]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-12">
        {/* Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#781b22] via-[#a51d26] to-[#c33b32] p-7 text-white shadow-lg sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white/90">
              <Heart size={15} />
              YOUR COLLECTION
            </span>

            <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
              Your Wishlist
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-white/80 sm:text-base">
              All your favorite pizzas, saved in one place. Come back anytime
              and find something delicious.
            </p>

            <Link
              href="/menu"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#a51d26] shadow-md transition hover:-translate-y-0.5 hover:bg-[#fff3e9]"
            >
              Explore Menu
              <ArrowRight size={17} />
            </Link>
          </div>

          <Heart
            size={190}
            strokeWidth={0.8}
            className="pointer-events-none absolute -bottom-8 right-8 hidden rotate-12 text-white/10 lg:block"
          />
        </section>

        {/* Wishlist Content */}
        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#392b27] dark:text-[#faf0e8]">
                Saved Items
              </h2>

              <p className="mt-1 text-sm text-[#89776e] dark:text-gray-400">
                {loading
                  ? "Loading your saved items..."
                  : `${items.length} ${items.length === 1 ? "item" : "items"} saved`}
              </p>
            </div>

            {!loading && items.length > 0 && (
              <span className="rounded-full bg-[#fff0e7] px-4 py-2 text-sm font-semibold text-[#a51d26] dark:bg-[#3b1c18] dark:text-red-400">
                <Heart size={15} className="mr-2 inline fill-current" />
                {items.length} Saved
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-3xl border border-[#f0e5dc] bg-white py-20 dark:border-[#482323] dark:bg-[#241311]">
              <LoaderCircle
                className="animate-spin text-[#a51d26]"
                size={30}
              />
              <span className="ml-3 text-sm text-[#89776e] dark:text-gray-400">
                Loading your wishlist...
              </span>
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-white px-6 py-12 text-center dark:border-red-900 dark:bg-[#241311]">
              <p className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>

              <button
                onClick={fetchWishlist}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#a51d26] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#851820]"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          ) : items.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="group overflow-hidden rounded-3xl border border-[#f0e5dc] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-[#482323] dark:bg-[#241311]"
                >
                  {/* Image */}
                  <div className="relative h-56 overflow-hidden bg-[#fff0e7] dark:bg-[#3b1c18]">
                    {item.images?.[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.itemName}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <PackageOpen
                          size={45}
                          className="text-[#b83a32]"
                        />
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold capitalize text-[#a51d26] shadow-sm">
                      {item.category}
                    </span>

                    <button
                      onClick={() => removeFromWishlist(item._id)}
                      disabled={removingId === item._id}
                      aria-label={`Remove ${item.itemName} from wishlist`}
                      title="Remove from wishlist"
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#a51d26] shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {removingId === item._id ? (
                        <LoaderCircle size={19} className="animate-spin" />
                      ) : (
                        <Trash2 size={19} />
                      )}
                    </button>
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-[#392b27] dark:text-[#faf0e8]">
                      {item.itemName}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#89776e] dark:text-gray-400">
                      {item.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="text-xl font-bold text-[#a51d26] dark:text-red-400">
                        ৳{item.price}
                      </span>

                      <span className="flex items-center gap-1 text-xs text-[#89776e] dark:text-gray-400">
                        <MapPin size={14} />
                        {item.location}
                      </span>
                    </div>

                    <Link
                      href="/menu"
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#a51d26] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#851820]"
                    >
                      <ShoppingBag size={16} />
                      Explore Menu
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#e8d6c9] bg-white px-6 py-16 text-center shadow-sm dark:border-[#482323] dark:bg-[#241311]">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#fff0e7] dark:bg-[#3b1c18]">
                <Heart
                  size={35}
                  className="text-[#b83a32] dark:text-red-400"
                />
              </div>

              <h3 className="mt-6 text-lg font-bold text-[#392b27] dark:text-[#faf0e8]">
                Your wishlist is empty!
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-[#89776e] dark:text-gray-400">
                You haven&apos;t saved any pizzas yet. Browse our menu and tap
                the heart icon on your favorite items to save them here.
              </p>

              <Link
                href="/menu"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#a51d26] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#851820]"
              >
                <ShoppingBag size={17} />
                Browse Menu
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}