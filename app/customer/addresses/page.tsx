"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  ArrowLeft,
  LoaderCircle,
  X,
  Home,
  Building2,
  MapPinned,
} from "lucide-react";

interface SavedAddress {
  _id: string;
  label: string;
  address: string;
  isDefault: boolean;
  createdAt: string;
}

export default function CustomerAddressesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [label, setLabel] = useState("Home");
  const [address, setAddress] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  // Authentication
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

  // Fetch saved addresses
  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/api/orders/addresses");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch addresses.");
      }

      setAddresses(data.addresses || []);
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

  useEffect(() => {
    if (!isPending && session?.user.role === "customer") {
      fetchAddresses();
    }
  }, [session, isPending]);

  // Reset form
  const resetForm = () => {
    setLabel("Home");
    setAddress("");
    setIsDefault(false);
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  // Open edit form
  const handleEdit = (savedAddress: SavedAddress) => {
    setEditingId(savedAddress._id);
    setLabel(savedAddress.label);
    setAddress(savedAddress.address);
    setIsDefault(savedAddress.isDefault);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Save or update address
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const addressData = {
        label,
        address,
        isDefault,
      };

      const endpoint = editingId
        ? `/api/orders/addresses/${editingId}`
        : "/api/orders/addresses";

      const response = await apiRequest(endpoint, {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(addressData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save address.");
      }

      setSuccess(data.message);
      resetForm();
      await fetchAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Set default address
  const handleSetDefault = async (id: string) => {
    try {
      setError("");
      setSuccess("");

      const response = await apiRequest(
        `/api/orders/addresses/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isDefault: true }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update default address.");
      }

      setSuccess("Default address updated successfully.");
      await fetchAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    }
  };

  // Delete address
  const handleDelete = async (id: string) => {
    try {
      setError("");
      setSuccess("");

      const response = await apiRequest(
        `/api/orders/addresses/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete address.");
      }

      setSuccess(data.message);
      setDeletingId(null);
      await fetchAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    }
  };

  const getAddressIcon = (addressLabel: string) => {
    switch (addressLabel.toLowerCase()) {
      case "home":
        return Home;
      case "office":
      case "university":
        return Building2;
      default:
        return MapPinned;
    }
  };

  if (isPending || !session || session.user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50 dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-red-600" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-10 text-gray-900 transition-colors dark:bg-[#170908] dark:text-[#faf0e8] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/customer/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm text-gray-600 transition hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                <MapPin size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  My Addresses
                </h1>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Manage your saved delivery locations.
                </p>
              </div>
            </div>
          </div>

          {!showForm && (
            <button
              onClick={() => {
                setShowForm(true);
                setEditingId(null);
                setLabel("Home");
                setAddress("");
                setIsDefault(addresses.length === 0);
                setError("");
                setSuccess("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              <Plus size={19} />
              Add New Address
            </button>
          )}
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
            {success}
          </div>
        )}

        {/* Address Form */}
        {showForm && (
          <div className="mb-8 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm dark:border-[#482323] dark:bg-[#241311] sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Address" : "Add New Address"}
              </h2>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-600 dark:hover:bg-[#3b211d]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Address Label
                </label>

                <select
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#65403a] dark:bg-[#170908] dark:text-[#faf0e8] dark:focus:ring-red-950"
                >
                  <option value="Home">Home</option>
                  <option value="University">University</option>
                  <option value="Office">Office</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Complete Delivery Address
                </label>

                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  rows={4}
                  maxLength={300}
                  placeholder="Enter your house number, street, area, city..."
                  className="w-full resize-none rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#65403a] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-gray-500 dark:focus:ring-red-950"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {address.length}/300
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="h-4 w-4 accent-red-600"
                />

                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Set as my default delivery address
                </span>
              </label>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : editingId ? (
                    "Update Address"
                  ) : (
                    "Save Address"
                  )}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-[#65403a] dark:text-gray-300 dark:hover:bg-[#3b211d]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Address List */}
        {loading ? (
          <div className="flex items-center justify-center rounded-2xl bg-white py-20 shadow-sm dark:bg-[#241311]">
            <LoaderCircle className="animate-spin text-red-600" size={30} />
            <span className="ml-3 text-sm text-gray-500 dark:text-gray-400">
              Loading addresses...
            </span>
          </div>
        ) : addresses.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {addresses.map((savedAddress) => {
              const Icon = getAddressIcon(savedAddress.label);

              return (
                <div
                  key={savedAddress._id}
                  className={`rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md dark:bg-[#241311] ${
                    savedAddress.isDefault
                      ? "border-red-300 dark:border-red-800"
                      : "border-orange-100 dark:border-[#482323]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300">
                        <Icon size={22} />
                      </div>

                      <div>
                        <h3 className="font-bold">{savedAddress.label}</h3>

                        {savedAddress.isDefault && (
                          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                            <Star size={13} fill="currentColor" />
                            Default Address
                          </span>
                        )}
                      </div>
                    </div>

                    <MapPin
                      size={19}
                      className="shrink-0 text-gray-400"
                    />
                  </div>

                  <p className="mt-5 min-h-16 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600 dark:text-gray-400">
                    {savedAddress.address}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4 dark:border-[#482323]">
                    <button
                      onClick={() => handleEdit(savedAddress)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-orange-50 hover:text-red-600 dark:text-gray-300 dark:hover:bg-[#3b211d] dark:hover:text-red-400"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    {!savedAddress.isDefault && (
                      <button
                        onClick={() => handleSetDefault(savedAddress._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-orange-50 hover:text-red-600 dark:text-gray-300 dark:hover:bg-[#3b211d] dark:hover:text-red-400"
                      >
                        <Star size={15} />
                        Set Default
                      </button>
                    )}

                    <button
                      onClick={() =>
                        setDeletingId(
                          deletingId === savedAddress._id
                            ? null
                            : savedAddress._id
                        )
                      }
                      className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>

                  {deletingId === savedAddress._id && (
                    <div className="mt-4 rounded-xl bg-red-50 p-4 dark:bg-red-950/40">
                      <p className="text-sm font-medium text-red-700 dark:text-red-300">
                        Are you sure you want to delete this address?
                      </p>

                      <div className="mt-3 flex gap-3">
                        <button
                          onClick={() => handleDelete(savedAddress._id)}
                          className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Yes, Delete
                        </button>

                        <button
                          onClick={() => setDeletingId(null)}
                          className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-600 dark:border-[#65403a] dark:text-gray-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-orange-200 bg-white px-6 py-16 text-center dark:border-[#65403a] dark:bg-[#241311]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300">
              <MapPin size={30} />
            </div>

            <h3 className="mt-5 text-lg font-bold">
              No saved addresses yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
              Save your delivery locations to make your next PizzaHub order
              faster and easier.
            </p>

            {!showForm && (
              <button
                onClick={() => {
                  setShowForm(true);
                  setIsDefault(true);
                  setError("");
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <Plus size={18} />
                Add Your First Address
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}