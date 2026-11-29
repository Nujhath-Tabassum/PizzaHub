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
  Star,
  MessageSquare,
  Pencil,
  Trash2,
  Send,
  X,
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

type Review = {
  _id: string;
  itemId: string;
  customerId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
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

  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewError, setReviewError] = useState("");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  const [message, setMessage] = useState("");

  const canOrder = session?.user.role === "customer";

  const ownReview = reviews.find(
    (review) => review.customerId === session?.user.id
  );

  const fetchReviews = async () => {
    try {
      setReviewsLoading(true);
      setReviewError("");

      const response = await apiRequest(`/api/reviews/${id}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load reviews.");
      }

      setReviews(data.reviews || []);
      setAverageRating(data.averageRating || 0);
      setTotalReviews(data.totalReviews || 0);
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : "Unable to load reviews."
      );
    } finally {
      setReviewsLoading(false);
    }
  };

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
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
    fetchReviews();
  }, [id, session, sessionLoading, router]);

  const handleReviewSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!comment.trim()) {
      setMessage("Please write a review.");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");

      const isEditing = Boolean(editingReviewId);

      const response = await apiRequest(
        isEditing
          ? `/api/reviews/${editingReviewId}`
          : `/api/reviews/${id}`,
        {
          method: isEditing ? "PATCH" : "POST",
          body: JSON.stringify({
            rating,
            comment: comment.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit review.");
      }

      setMessage(data.message);
      setComment("");
      setRating(5);
      setEditingReviewId(null);

      await fetchReviews();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (review: Review) => {
    setEditingReviewId(review._id);
    setRating(review.rating);
    setComment(review.comment);
    setMessage("");

    document.getElementById("review-form")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleDelete = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your review?"
    );

    if (!confirmed) return;

    try {
      setDeletingReviewId(reviewId);
      setMessage("");

      const response = await apiRequest(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete review.");
      }

      setMessage(data.message);
      setEditingReviewId(null);
      setComment("");
      setRating(5);

      await fetchReviews();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setDeletingReviewId(null);
    }
  };

  const cancelEditing = () => {
    setEditingReviewId(null);
    setComment("");
    setRating(5);
    setMessage("");
  };

  const renderStars = (value: number, interactive = false) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => setRating(star)}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            className={
              interactive
                ? "transition hover:scale-110"
                : "cursor-default"
            }
          >
            <Star
              size={interactive ? 27 : 17}
              className={
                star <= value
                  ? "fill-amber-400 text-amber-400"
                  : "text-gray-300 dark:text-[#65534c]"
              }
            />
          </button>
        ))}
      </div>
    );
  };

  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fffaf3] transition-colors dark:bg-[#170908]">
        <LoaderCircle
          size={38}
          className="animate-spin text-[#a52b2b] dark:text-[#ed7772]"
        />
      </main>
    );
  }

  if (!session) return null;

  if (error || !item) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#fffaf3] px-6 text-center transition-colors dark:bg-[#170908]">
        <Pizza size={50} className="text-orange-300 dark:text-[#a76a51]" />

        <h1 className="mt-5 text-2xl font-bold text-[#321c1b] dark:text-[#faf0e8]">
          Menu Item Not Found
        </h1>

        <p className="mt-2 text-gray-500 dark:text-[#c4b5ae]">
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

  return (
    <main className="min-h-screen bg-[#fffaf3] px-5 py-12 text-[#321c1b] transition-colors dark:bg-[#170908] dark:text-[#faf0e8] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/menu"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#a52b2b] hover:underline dark:text-[#ed7772]"
        >
          <ArrowLeft size={17} />
          Back to Menu
        </Link>

        {/* Menu Item Details */}
        <div className="grid overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm transition-colors dark:border-[#422522] dark:bg-[#231412] md:grid-cols-2">
          <div className="min-h-80 bg-orange-50 dark:bg-[#32201c]">
            {item.images?.[0] ? (
              <img
                src={item.images[0]}
                alt={item.itemName}
                className="h-full min-h-80 w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-80 items-center justify-center">
                <Pizza size={90} className="text-orange-200 dark:text-[#765047]" />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-10">
            <span className="w-fit rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold text-[#a52b2b] dark:bg-[#402624] dark:text-[#ed7772]">
              {item.category}
            </span>

            <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
              {item.itemName}
            </h1>

            <p className="mt-5 leading-8 text-gray-600 dark:text-[#c4b5ae]">
              {item.description}
            </p>

            <div className="mt-7 border-t border-orange-100 pt-6 dark:border-[#422522]">
              <p className="text-sm text-gray-500 dark:text-[#a99890]">
                Price
              </p>

              <p className="mt-1 text-3xl font-bold text-[#a52b2b] dark:text-[#ed7772]">
                ৳{item.price}
              </p>
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm text-gray-600 dark:text-[#c4b5ae]">
              <MapPin size={18} className="text-[#a52b2b] dark:text-[#ed7772]" />
              {item.location}
            </div>

            {canOrder ? (
              <button
                onClick={() =>
                  router.push(`/customer/orders/new?itemId=${item._id}`)
                }
                className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-[#a52b2b] px-6 py-4 font-semibold text-white transition hover:bg-[#811f24]"
              >
                <ShoppingBag size={19} />
                Order Now
              </button>
            ) : (
              <p className="mt-8 rounded-xl bg-orange-50 p-4 text-center text-sm text-[#8b3830] dark:bg-[#402624] dark:text-[#edb0a5]">
                Ordering is available for customer accounts only.
              </p>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-12">
          <div className="mb-7">
            <div className="flex items-center gap-3">
              <MessageSquare size={25} className="text-[#a52b2b] dark:text-[#ed7772]" />

              <h2 className="text-2xl font-bold sm:text-3xl">
                Customer Reviews
              </h2>
            </div>

            <p className="mt-2 text-sm text-gray-500 dark:text-[#a99890]">
              See what customers think about this pizza.
            </p>
          </div>

          {/* Rating Summary */}
          <div className="mb-8 flex flex-col gap-5 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm transition-colors dark:border-[#422522] dark:bg-[#231412] sm:flex-row sm:items-center">
            <div>
              <p className="text-4xl font-bold text-[#a52b2b] dark:text-[#ed7772]">
                {averageRating.toFixed(1)}
                <span className="text-lg text-gray-400 dark:text-[#a99890]">
                  {" "} / 5
                </span>
              </p>

              <div className="mt-2">
                {renderStars(Math.round(averageRating))}
              </div>

              <p className="mt-2 text-sm text-gray-500 dark:text-[#a99890]">
                Based on {totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>

          {/* Review Form */}
          {canOrder && (
            <div
              id="review-form"
              className="mb-10 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm transition-colors dark:border-[#422522] dark:bg-[#231412] sm:p-8"
            >
              <h3 className="text-xl font-bold">
                {editingReviewId ? "Edit Your Review" : "Write a Review"}
              </h3>

              <p className="mt-2 text-sm text-gray-500 dark:text-[#a99890]">
                Share your experience with other customers.
              </p>

              {ownReview && !editingReviewId ? (
                <div className="mt-5 rounded-xl bg-orange-50 p-4 text-sm text-[#8b3830] dark:bg-[#402624] dark:text-[#edb0a5]">
                  You have already reviewed this item. You can edit or delete
                  your existing review below.
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="mt-6">
                  <label className="mb-3 block text-sm font-semibold">
                    Your Rating
                  </label>

                  {renderStars(rating, true)}

                  <label
                    htmlFor="review-comment"
                    className="mb-2 mt-6 block text-sm font-semibold"
                  >
                    Your Review
                  </label>

                  <textarea
                    id="review-comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us what you think about this pizza..."
                    rows={4}
                    maxLength={1000}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#a52b2b] dark:border-[#55332e] dark:bg-[#170908] dark:text-[#faf0e8] dark:placeholder:text-[#8e7b74]"
                  />

                  <p className="mt-1 text-right text-xs text-gray-400 dark:text-[#8e7b74]">
                    {comment.length}/1000 characters
                  </p>

                  {message && (
                    <p className="mt-3 text-sm text-[#a52b2b] dark:text-[#ed7772]">
                      {message}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#a52b2b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#811f24] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? (
                        <LoaderCircle size={17} className="animate-spin" />
                      ) : (
                        <Send size={17} />
                      )}

                      {editingReviewId ? "Update Review" : "Submit Review"}
                    </button>

                    {editingReviewId && (
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-[#55332e] dark:text-[#c4b5ae] dark:hover:bg-[#32201c]"
                      >
                        <X size={17} />
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}

              {ownReview && !editingReviewId && message && (
                <p className="mt-3 text-sm text-[#a52b2b] dark:text-[#ed7772]">
                  {message}
                </p>
              )}
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-5">
            {reviewsLoading ? (
              <div className="flex justify-center py-12">
                <LoaderCircle
                  size={32}
                  className="animate-spin text-[#a52b2b] dark:text-[#ed7772]"
                />
              </div>
            ) : reviewError ? (
              <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-950/30">
                <p className="text-sm text-red-700 dark:text-red-300">
                  {reviewError}
                </p>

                <button
                  onClick={fetchReviews}
                  className="mt-3 text-sm font-semibold text-red-700 underline dark:text-red-300"
                >
                  Try Again
                </button>
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-orange-200 bg-white px-6 py-12 text-center transition-colors dark:border-[#55332e] dark:bg-[#231412]">
                <MessageSquare
                  size={40}
                  className="mx-auto text-orange-200 dark:text-[#765047]"
                />

                <h3 className="mt-4 text-lg font-bold">
                  No Reviews Yet
                </h3>

                <p className="mt-2 text-sm text-gray-500 dark:text-[#a99890]">
                  Be the first customer to share your experience!
                </p>
              </div>
            ) : (
              reviews.map((review) => {
                const isOwnReview =
                  review.customerId === session.user.id;

                return (
                  <article
                    key={review._id}
                    className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm transition-colors dark:border-[#422522] dark:bg-[#231412]"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        {renderStars(review.rating)}

                        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600 dark:text-[#c4b5ae]">
                          {review.comment}
                        </p>

                        <p className="mt-4 text-xs text-gray-400 dark:text-[#8e7b74]">
                          {new Date(review.createdAt).toLocaleDateString(
                            "en-BD",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}

                          {review.updatedAt !== review.createdAt &&
                            " · Edited"}
                        </p>
                      </div>

                      {isOwnReview && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(review)}
                            className="flex items-center gap-1 rounded-lg border border-orange-100 px-3 py-2 text-xs font-semibold text-[#a52b2b] transition hover:bg-orange-50 dark:border-[#55332e] dark:text-[#ed7772] dark:hover:bg-[#32201c]"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(review._id)}
                            disabled={deletingReviewId === review._id}
                            className="flex items-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                          >
                            {deletingReviewId === review._id ? (
                              <LoaderCircle
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={14} />
                            )}

                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}