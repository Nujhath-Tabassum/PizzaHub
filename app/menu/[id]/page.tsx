"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Pizza,
  LoaderCircle,
  ShoppingBag,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type MenuItem = {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images?: string[];
  vendorId?: string;
};

export default function MenuDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (sessionLoading) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    const fetchItem = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(`/api/menu/${id}`);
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
  }, [id, session, sessionLoading, router]);

  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fffaf3]">
        <LoaderCircle
          size={38}
          className="animate-spin text-[#a52b2b]"
        />
      </main>
    );
  }

  if (!session) return null;

  if (error || !item) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#fffaf3] px-6 text-center">
        <Pizza size={50} className="text-orange-300" />

        <h1 className="mt-5 text-2xl font-bold text-[#321c1b]">
          Menu Item Not Found
        </h1>

        <p className="mt-2 text-gray-500">
          {error || "This menu item is unavailable."}
        </p>

        <Link
          href="/menu"
          className="mt-6 rounded-lg bg-[#a52b2b] px-6 py-3 text-sm font-semibold text-white"
        >
          Back to Menu
        </Link>
      </main>
    );
  }

  const canOrder = session.user.role === "customer";

  return (
    <main className="min-h-screen bg-[#fffaf3] px-5 py-12 text-[#321c1b] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/menu"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#a52b2b] hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Menu
        </Link>

        <div className="grid overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm md:grid-cols-2">
          {/* Image */}
          <div className="min-h-80 bg-orange-50">
            {item.images?.[0] ? (
              <img
                src={item.images[0]}
                alt={item.itemName}
                className="h-full min-h-80 w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-80 items-center justify-center">
                <Pizza size={90} className="text-orange-200" />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <span className="w-fit rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold text-[#a52b2b]">
              {item.category}
            </span>

            <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
              {item.itemName}
            </h1>

            <p className="mt-5 leading-8 text-gray-600">
              {item.description}
            </p>

            <div className="mt-7 border-t border-orange-100 pt-6">
              <p className="text-sm text-gray-500">Price</p>

              <p className="mt-1 text-3xl font-bold text-[#a52b2b]">
                ৳{item.price}
              </p>
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm text-gray-600">
              <MapPin size={18} className="text-[#a52b2b]" />
              {item.location}
            </div>

            {canOrder ? (
              <button
                onClick={() =>
                  router.push(
                    `/customer/orders/new?itemId=${item._id}`
                  )
                }
                className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-[#a52b2b] px-6 py-4 font-semibold text-white transition hover:bg-[#811f24]"
              >
                <ShoppingBag size={19} />
                Order Now
              </button>
            ) : (
              <p className="mt-8 rounded-xl bg-orange-50 p-4 text-center text-sm text-[#8b3830]">
                Ordering is available for customer accounts only.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}