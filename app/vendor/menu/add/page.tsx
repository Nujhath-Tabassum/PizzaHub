
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  LoaderCircle,
  Pizza,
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

export default function AddMenuItemPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [formData, setFormData] = useState({
    itemName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const previewUrls = useRef<string[]>([]);

  const [loading, setLoading] = useState(false);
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
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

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

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (images.length + selectedFiles.length > 5) {
      setError("You can upload a maximum of 5 images.");
      e.target.value = "";
      return;
    }

    const validFiles = selectedFiles.filter(
      (file) =>
        ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
        file.size <= 15 * 1024 * 1024
    );

    if (validFiles.length !== selectedFiles.length) {
      setError("Only JPG, PNG, and WEBP images up to 15 MB are allowed.");
    } else {
      setError("");
    }

    const newPreviews = validFiles.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrls.current.push(url);
      return url;
    });

    setImages((current) => [...current, ...validFiles]);
    setPreviews((current) => [...current, ...newPreviews]);

    e.target.value = "";
  };

  const removeImage = (index: number) => {
    const preview = previews[index];

    if (preview) {
      URL.revokeObjectURL(preview);
      previewUrls.current = previewUrls.current.filter(
        (url) => url !== preview
      );
    }

    setImages((current) => current.filter((_, i) => i !== index));
    setPreviews((current) => current.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (images.length === 0) {
      setError("Please select at least one menu item image.");
      return;
    }

    const price = Number(formData.price);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    try {
      setLoading(true);

      // Upload images to ImgBB through the backend
      const uploadData = new FormData();

      images.forEach((image) => {
        uploadData.append("images", image);
      });

      const uploadResponse = await apiRequest("/api/menu/upload", {
        method: "POST",
        body: uploadData,
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadResult.message || "Failed to upload images."
        );
      }

      // Create menu item using the uploaded image URLs
      const response = await apiRequest("/api/menu", {
        method: "POST",
        body: JSON.stringify({
          ...formData,
          price,
          images: uploadResult.images,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add menu item.");
      }

      setSuccess(
        "Menu item submitted successfully! Waiting for admin approval."
      );

      setTimeout(() => {
        router.push("/vendor/menu");
      }, 1500);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending || !session || session.user.role !== "vendor") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffaf5] dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#c62828]" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] px-5 py-10 text-[#29201e] dark:bg-[#170908] dark:text-[#faf0e8] sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/vendor/menu"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#806d64] transition hover:text-[#c62828] dark:text-gray-400 dark:hover:text-red-400"
        >
          <ArrowLeft size={17} />
          Back to My Menu Items
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#c62828] dark:text-red-400">
            Vendor Dashboard
          </p>

          <h1 className="text-3xl font-bold text-[#351c1c] dark:text-[#faf0e8] sm:text-4xl">
            Add Menu Item
          </h1>

          <p className="mt-2 text-[#806d64] dark:text-gray-400">
            Add a new delicious item to your restaurant menu.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-[#f0e2d9] bg-white p-6 shadow-sm dark:border-[#482323] dark:bg-[#241311] sm:p-8"
        >
          <div>
            <h2 className="text-lg font-bold text-[#351c1c] dark:text-[#faf0e8]">
              Basic Information
            </h2>

            <p className="mt-1 text-sm text-[#947d73] dark:text-gray-400">
              Provide the main details of your menu item.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#654b43] dark:text-gray-300">
              Item Name *
            </label>

            <input
              name="itemName"
              value={formData.itemName}
              onChange={handleChange}
              placeholder="e.g. Margherita Pizza"
              required
              maxLength={100}
              className="w-full rounded-xl border border-[#eadbd2] bg-white px-4 py-3 text-sm text-[#29201e] outline-none transition placeholder:text-gray-400 focus:border-[#c62828] focus:ring-2 focus:ring-[#c62828]/10 dark:border-[#482323] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-gray-500"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#654b43] dark:text-gray-300">
                Category *
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#eadbd2] bg-white px-4 py-3 text-sm text-[#29201e] outline-none focus:border-[#c62828] dark:border-[#482323] dark:bg-[#170908] dark:text-[#faf0e8]"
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
              <label className="mb-2 block text-sm font-semibold text-[#654b43] dark:text-gray-300">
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
                className="w-full rounded-xl border border-[#eadbd2] bg-white px-4 py-3 text-sm text-[#29201e] outline-none focus:border-[#c62828] dark:border-[#482323] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#654b43] dark:text-gray-300">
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
              className="w-full resize-none rounded-xl border border-[#eadbd2] bg-white px-4 py-3 text-sm text-[#29201e] outline-none focus:border-[#c62828] dark:border-[#482323] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-gray-500"
            />

            <p className="mt-1 text-right text-xs text-[#947d73] dark:text-gray-500">
              {formData.description.length}/1000
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#654b43] dark:text-gray-300">
              Restaurant Location *
            </label>

            <input
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Sylhet, Bangladesh"
              required
              className="w-full rounded-xl border border-[#eadbd2] bg-white px-4 py-3 text-sm text-[#29201e] outline-none focus:border-[#c62828] dark:border-[#482323] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-gray-500"
            />
          </div>

          <div className="border-t border-[#f2e8e2] pt-6 dark:border-[#482323]">
            <h2 className="text-lg font-bold text-[#351c1c] dark:text-[#faf0e8]">
              Menu Item Images
            </h2>

            <p className="mt-1 text-sm text-[#947d73] dark:text-gray-400">
              Upload JPG, PNG, or WEBP images. Maximum 5 images, 15 MB each.
            </p>

            <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#eadbd2] bg-[#fffaf5] px-5 py-8 text-center transition hover:border-[#c62828] hover:bg-[#fff5ef] dark:border-[#482323] dark:bg-[#170908] dark:hover:bg-[#2b1714]">
              <ImagePlus className="mb-3 h-9 w-9 text-[#c62828] dark:text-red-400" />

              <span className="text-sm font-semibold text-[#654b43] dark:text-gray-300">
                Click to select images
              </span>

              <span className="mt-1 text-xs text-[#947d73] dark:text-gray-500">
                {images.length}/5 images selected
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                disabled={images.length >= 5}
                className="hidden"
              />
            </label>

            {previews.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {previews.map((preview, index) => (
                  <div
                    key={preview}
                    className="relative overflow-hidden rounded-xl border border-[#eadbd2] dark:border-[#482323]"
                  >
                    <img
                      src={preview}
                      alt={`Menu item preview ${index + 1}`}
                      className="h-36 w-full object-cover"
                    />

                    {index === 0 && (
                      <span className="absolute bottom-0 left-0 right-0 bg-[#fff5ef] px-2 py-2 text-center text-xs font-semibold text-[#c62828] dark:bg-[#351c1c] dark:text-red-400">
                        Main Image
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-2 top-2 rounded-lg bg-white p-2 text-red-600 shadow transition hover:bg-red-50 dark:bg-[#241311] dark:text-red-400 dark:hover:bg-[#482323]"
                      aria-label={`Remove image ${index + 1}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900/60 dark:bg-green-950/30 dark:text-green-300">
              {success}
            </div>
          )}

          <div className="rounded-xl bg-[#fff5ef] p-4 text-sm text-[#806d64] dark:bg-[#351c1c] dark:text-gray-300">
            <div className="flex gap-3">
              <Pizza className="mt-0.5 h-5 w-5 shrink-0 text-[#c62828] dark:text-red-400" />

              <p>
                Your new menu item will initially have{" "}
                <strong className="text-[#351c1c] dark:text-[#faf0e8]">
                  Pending
                </strong>{" "}
                status. It will appear in the public menu after admin approval.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#f2e8e2] pt-6 dark:border-[#482323] sm:flex-row sm:justify-end">
            <Link
              href="/vendor/menu"
              className="rounded-xl border border-[#eadbd2] px-6 py-3 text-center text-sm font-semibold text-[#654b43] transition hover:bg-[#fff5ef] dark:border-[#482323] dark:text-gray-300 dark:hover:bg-[#351c1c]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c62828] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#a51d26] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Uploading & Saving...
                </>
              ) : (
                <>
                  <ImagePlus size={18} />
                  Add Menu Item
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
