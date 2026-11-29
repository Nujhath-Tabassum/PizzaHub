
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 15 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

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

  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const previewUrls = useRef<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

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

        setExistingImages(item.images || []);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong."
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const currentCount = existingImages.length + newImages.length;

    if (currentCount + selectedFiles.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      e.target.value = "";
      return;
    }

    const validFiles: File[] = [];

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError("Only JPG, PNG, and WEBP images are allowed.");
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError("Each image must be smaller than 15 MB.");
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      const newPreviews = validFiles.map((file) => {
        const url = URL.createObjectURL(file);
        previewUrls.current.push(url);
        return url;
      });

      setNewImages((current) => [...current, ...validFiles]);
      setPreviews((current) => [...current, ...newPreviews]);
      setError("");
    }

    e.target.value = "";
  };

  const removeExistingImage = (index: number) => {
    setExistingImages((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  const removeNewImage = (index: number) => {
    const preview = previews[index];

    URL.revokeObjectURL(preview);

    previewUrls.current = previewUrls.current.filter(
      (url) => url !== preview
    );

    setNewImages((current) => current.filter((_, i) => i !== index));
    setPreviews((current) => current.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.itemName.trim() ||
      !formData.description.trim() ||
      !formData.location.trim() ||
      !formData.category
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      Number(formData.price) <= 0 ||
      !Number.isFinite(Number(formData.price))
    ) {
      setError("Please enter a valid price.");
      return;
    }

    if (existingImages.length + newImages.length === 0) {
      setError("Please keep or upload at least one image.");
      return;
    }

    if (existingImages.length + newImages.length > MAX_IMAGES) {
      setError("You can have a maximum of 5 images.");
      return;
    }

    try {
      setSaving(true);

      let uploadedImages: string[] = [];

      if (newImages.length > 0) {
        const uploadData = new FormData();

        newImages.forEach((image) => {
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

        uploadedImages = uploadResult.images;
      }

      const finalImages = [...existingImages, ...uploadedImages];

      const response = await apiRequest(`/api/menu/vendor/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...formData,
          itemName: formData.itemName.trim(),
          description: formData.description.trim(),
          location: formData.location.trim(),
          price: Number(formData.price),
          images: finalImages,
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
        error instanceof Error ? error.message : "Something went wrong."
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
            Edit Menu Item
          </h1>

          <p className="mt-2 text-[#806d64] dark:text-gray-400">
            Update the information and images of your menu item.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-[#f0e2d9] bg-white p-6 shadow-sm dark:border-[#482323] dark:bg-[#241311] sm:p-8"
        >
          <div>
            <h2 className="text-lg font-bold text-[#351c1c] dark:text-[#faf0e8]">
              Basic Information
            </h2>

            <p className="mt-1 text-sm text-[#947d73] dark:text-gray-400">
              Update the main details of your menu item.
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
              Keep existing images or upload new JPG, PNG, or WEBP images.
              Maximum 5 images, 15 MB each.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {existingImages.map((image, index) => (
                <div
                  key={`existing-${index}`}
                  className="relative overflow-hidden rounded-xl border border-[#eadbd2] dark:border-[#482323]"
                >
                  <img
                    src={image}
                    alt={`Existing menu image ${index + 1}`}
                    className="h-36 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow transition hover:bg-red-50 dark:bg-[#241311] dark:text-red-400 dark:hover:bg-[#482323]"
                    aria-label="Remove existing image"
                  >
                    <Trash2 size={16} />
                  </button>

                  {index === 0 && (
                    <p className="bg-[#fff5ef] px-3 py-2 text-xs font-semibold text-[#c62828] dark:bg-[#351c1c] dark:text-red-400">
                      Existing Image
                    </p>
                  )}
                </div>
              ))}

              {previews.map((preview, index) => (
                <div
                  key={`new-${index}`}
                  className="relative overflow-hidden rounded-xl border border-[#eadbd2] dark:border-[#482323]"
                >
                  <img
                    src={preview}
                    alt={`New menu image ${index + 1}`}
                    className="h-36 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow transition hover:bg-red-50 dark:bg-[#241311] dark:text-red-400 dark:hover:bg-[#482323]"
                    aria-label="Remove new image"
                  >
                    <Trash2 size={16} />
                  </button>

                  <p className="bg-[#fff5ef] px-3 py-2 text-xs font-semibold text-[#c62828] dark:bg-[#351c1c] dark:text-red-400">
                    New Image
                  </p>
                </div>
              ))}
            </div>

            {existingImages.length + newImages.length < MAX_IMAGES && (
              <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#eadbd2] px-5 py-8 text-center transition hover:border-[#c62828] hover:bg-[#fffaf5] dark:border-[#482323] dark:hover:bg-[#351c1c]">
                <ImagePlus className="mb-2 h-8 w-8 text-[#c62828] dark:text-red-400" />

                <span className="text-sm font-semibold text-[#654b43] dark:text-gray-300">
                  Click to select images
                </span>

                <span className="mt-1 text-xs text-[#947d73] dark:text-gray-500">
                  JPG, PNG, WEBP · Maximum 15 MB each
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}

            <p className="mt-3 text-xs text-[#947d73] dark:text-gray-500">
              {existingImages.length + newImages.length}/5 images selected
            </p>
          </div>

          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900/60 dark:bg-green-950/30 dark:text-green-300">
              {success}
            </div>
          )}

          <div className="rounded-xl bg-[#fff5ef] p-4 text-sm text-[#806d64] dark:bg-[#351c1c] dark:text-gray-300">
            <div className="flex gap-3">
              <Pizza className="mt-0.5 h-5 w-5 shrink-0 text-[#c62828] dark:text-red-400" />

              <p>
                After editing, your menu item will return to{" "}
                <strong className="text-[#351c1c] dark:text-[#faf0e8]">
                  Pending
                </strong>{" "}
                status and require admin approval before appearing publicly again.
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
