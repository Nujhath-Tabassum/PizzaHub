"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  LoaderCircle,
  Pizza,
  Plus,
  Trash2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const categories = [
  "Classic Pizzas",
  "Vegetarian",
  "Meat Lovers",
  "Specialty Pizzas",
  "Sides & Appetizers",
  "Drinks & Desserts",
];

interface MenuItem {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
}

export default function EditMenuItemPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const itemId = params.id;

  const { data: session, isPending } = authClient.useSession();

  const [formData, setFormData] = useState({
    itemName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  const [images, setImages] = useState<string[]>([""]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    } else if (!isPending && session?.user.role !== "vendor") {
      router.replace("/");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session || session.user.role !== "vendor" || !itemId) {
      return;
    }

    const fetchItem = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch the vendor's own menu items.
        const response = await apiRequest("/api/menu/vendor");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load menu items.");
        }

        const item: MenuItem | undefined = result.items?.find(
          (menuItem: MenuItem) => menuItem._id === itemId
        );

        if (!item) {
          throw new Error("Menu item not found.");
        }

        setFormData({
          itemName: item.itemName,
          category: item.category,
          description: item.description,
          price: String(item.price),
          location: item.location,
        });

        setImages(
          item.images?.length > 0 ? item.images : [""]
        );
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [isPending, session, itemId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (index: number, value: string) => {
    setImages((current) =>
      current.map((image, i) => (i === index ? value : image))
    );
  };

  const addImageField = () => {
    if (images.length >= 5) {
      setError("You can add a maximum of 5 images.");
      return;
    }

    setImages((current) => [...current, ""]);
    setError("");
  };

  const removeImageField = (index: number) => {
    setImages((current) => current.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const imageUrls = images
      .map((image) => image.trim())
      .filter(Boolean);

    if (imageUrls.length === 0) {
      setError("Please provide at least one image URL.");
      return;
    }

    if (imageUrls.length > 5) {
      setError("You can add a maximum of 5 images.");
      return;
    }

    const validUrls = imageUrls.every((image) => {
      try {
        const url = new URL(image);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    });

    if (!validUrls) {
      setError("Please enter valid image URLs.");
      return;
    }

    if (Number(formData.price) <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    try {
      setSaving(true);

      const response = await apiRequest(`/api/menu/vendor/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          images: imageUrls,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update menu item.");
      }

      setSuccess(
        "Menu item updated successfully! It has been submitted for admin approval."
      );

      setTimeout(() => {
        router.push("/vendor/menu");
      }, 1500);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  if (
    isPending ||
    !session ||
    session.user.role !== "vendor" ||
    loading
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffaf5]">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#c62828]" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/vendor/menu"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#806d64] transition hover:text-[#c62828]"
        >
          <ArrowLeft size={17} />
          Back to My Menu Items
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#c62828]">
            Vendor Dashboard
          </p>

          <h1 className="text-3xl font-bold text-[#351c1c] sm:text-4xl">
            Edit Menu Item
          </h1>

          <p className="mt-2 text-[#806d64]">
            Update the information and images of your menu item.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-[#f0e2d9] bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <h2 className="text-lg font-bold text-[#351c1c]">
              Basic Information
            </h2>

            <p className="mt-1 text-sm text-[#947d73]">
              Update the main details of your menu item.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#654b43]">
              Item Name *
            </label>

            <input
              name="itemName"
              value={formData.itemName}
              onChange={handleChange}
              placeholder="e.g. Margherita Pizza"
              required
              maxLength={100}
              className="w-full rounded-xl border border-[#eadbd2] px-4 py-3 text-sm outline-none transition focus:border-[#c62828] focus:ring-2 focus:ring-[#c62828]/10"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#654b43]">
                Category *
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#eadbd2] bg-white px-4 py-3 text-sm outline-none focus:border-[#c62828]"
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#654b43]">
                Price (৳) *
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="e.g. 450"
                min="1"
                step="0.01"
                required
                className="w-full rounded-xl border border-[#eadbd2] px-4 py-3 text-sm outline-none focus:border-[#c62828]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#654b43]">
              Description *
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your menu item..."
              rows={4}
              maxLength={1000}
              required
              className="w-full resize-none rounded-xl border border-[#eadbd2] px-4 py-3 text-sm outline-none focus:border-[#c62828]"
            />

            <p className="mt-1 text-right text-xs text-[#947d73]">
              {formData.description.length}/1000
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#654b43]">
              Restaurant Location *
            </label>

            <input
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Sylhet, Bangladesh"
              required
              className="w-full rounded-xl border border-[#eadbd2] px-4 py-3 text-sm outline-none focus:border-[#c62828]"
            />
          </div>

          <div className="border-t border-[#f2e8e2] pt-6">
            <h2 className="text-lg font-bold text-[#351c1c]">
              Menu Item Images
            </h2>

            <p className="mt-1 text-sm text-[#947d73]">
              Update your image URLs. You can add up to 5 images.
            </p>

            <div className="mt-5 space-y-4">
              {images.map((image, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={image}
                      onChange={(e) =>
                        handleImageChange(index, e.target.value)
                      }
                      placeholder="https://example.com/pizza-image.jpg"
                      className="w-full rounded-xl border border-[#eadbd2] px-4 py-3 text-sm outline-none focus:border-[#c62828]"
                    />

                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeImageField(index)}
                        className="rounded-lg p-3 text-red-600 transition hover:bg-red-50"
                        aria-label="Remove image URL"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>

                  {image.trim() && (
                    <div className="overflow-hidden rounded-xl border border-[#eadbd2]">
                      <img
                        src={image.trim()}
                        alt={`Menu item preview ${index + 1}`}
                        className="h-40 w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        onLoad={(e) => {
                          e.currentTarget.style.display = "block";
                        }}
                      />

                      {index === 0 && (
                        <p className="bg-[#fff5ef] px-3 py-2 text-xs font-semibold text-[#c62828]">
                          Main Image
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {images.length < 5 && (
              <button
                type="button"
                onClick={addImageField}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#c62828] px-4 py-2.5 text-sm font-semibold text-[#c62828] transition hover:bg-[#fff5ef]"
              >
                <Plus size={17} />
                Add Another Image
              </button>
            )}

            <p className="mt-3 text-xs text-[#947d73]">
              {images.filter((image) => image.trim()).length}/5 image URLs added
            </p>
          </div>

          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          <div className="rounded-xl bg-[#fff5ef] p-4 text-sm text-[#806d64]">
            <div className="flex gap-3">
              <Pizza className="mt-0.5 h-5 w-5 shrink-0 text-[#c62828]" />

              <p>
                After editing, your menu item will return to{" "}
                <strong>Pending</strong> status and require admin approval
                before appearing publicly again.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#f2e8e2] pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/vendor/menu"
              className="rounded-xl border border-[#eadbd2] px-6 py-3 text-center text-sm font-semibold text-[#654b43] transition hover:bg-[#fff5ef]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c62828] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#a51d26] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <ImagePlus size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}