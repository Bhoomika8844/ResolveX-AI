
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "../../services/api";

export default function ReviewApproval() {
  const [reviews, setReviews] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);

  const [editedResponse, setEditedResponse] = useState("");
  const [reviewerFeedback, setReviewerFeedback] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================
  // FETCH REVIEWS
  // =====================================

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/reviews/");

      const reviewList = Array.isArray(data) ? data : [];

      setReviews(reviewList);

      setSelectedReview((previous) => {
        const updated = reviewList.find(
          (item) => item.id === previous?.id
        );

        return updated || reviewList[0] || null;
      });
    } catch (err) {
      setError(err.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // =====================================
  // SYNC SELECTED REVIEW
  // =====================================

  useEffect(() => {
    setEditedResponse(selectedReview?.generated_response || "");
    setReviewerFeedback(selectedReview?.reviewer_feedback || "");
  }, [selectedReview]);

  // =====================================
  // FILTER REVIEWS
  // =====================================

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch =
        review.customer_message
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        String(review.id).includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        review.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reviews, search, statusFilter]);

  // =====================================
  // STATISTICS
  // =====================================

  const pendingCount = reviews.filter(
    (review) => review.status === "Pending"
  ).length;

  const approvedCount = reviews.filter(
    (review) => review.status === "Approved"
  ).length;

  const rejectedCount = reviews.filter(
    (review) => review.status === "Rejected"
  ).length;

  // =====================================
  // APPROVE / REJECT REVIEW
  // =====================================

  const handleDecision = async (decision) => {
    if (!selectedReview) return;

    if (!editedResponse.trim()) {
      setError("The response cannot be empty.");
      return;
    }

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      const endpoint =
        decision === "approve"
          ? `/api/reviews/${selectedReview.id}/approve`
          : `/api/reviews/${selectedReview.id}/reject`;

      const updatedReview = await apiRequest(endpoint, {
        method: "PUT",
        body: JSON.stringify({
          generated_response: editedResponse.trim(),
          reviewer_feedback: reviewerFeedback.trim() || null,
        }),
      });

      setReviews((previous) =>
        previous.map((review) =>
          review.id === updatedReview.id
            ? updatedReview
            : review
        )
      );

      setSelectedReview(updatedReview);

      setSuccess(
        decision === "approve"
          ? "Response approved successfully."
          : "Response rejected successfully."
      );
    } catch (err) {
      setError(err.message || "Unable to process review.");
    } finally {
      setProcessing(false);
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="animate-spin text-indigo-600" size={28} />
        <span className="ml-3 text-gray-500">
          Loading reviews...
        </span>
      </div>
    );
  }

  // =====================================
  // DASHBOARD
  // =====================================

  return (
    <div className="space-y-7">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Review & Approval
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Inspect AI-generated responses before final approval.
          </p>
        </div>

        <button
          onClick={fetchReviews}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Reviews"
          value={reviews.length}
          icon={<FileText size={20} />}
        />

        <StatCard
          title="Pending"
          value={pendingCount}
          icon={<Clock size={20} />}
        />

        <StatCard
          title="Approved"
          value={approvedCount}
          icon={<CheckCircle2 size={20} />}
        />

        <StatCard
          title="Rejected"
          value={rejectedCount}
          icon={<XCircle size={20} />}
        />

      </div>

      {/* REVIEW WORKSPACE */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">

        {/* REVIEW LIST */}

        <div className="rounded-xl border border-gray-200 bg-white xl:col-span-4">

          <div className="border-b border-gray-100 p-5">
            <h2 className="font-semibold text-gray-900">
              Review Queue
            </h2>

            <div className="relative mt-4">
              <Search
                size={17}
                className="absolute left-3 top-3 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reviews..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="max-h-[600px] space-y-2 overflow-y-auto p-3">

            {filteredReviews.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400">
                No reviews found.
              </div>
            ) : (
              filteredReviews.map((review) => (
                <button
                  key={review.id}
                  onClick={() => {
                    setSelectedReview(review);
                    setError("");
                    setSuccess("");
                  }}
                  className={`w-full rounded-lg border p-4 text-left transition ${
                    selectedReview?.id === review.id
                      ? "border-indigo-300 bg-indigo-50"
                      : "border-gray-100 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gray-500">
                      REVIEW #{review.id}
                    </span>

                    <StatusBadge status={review.status} />
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm font-medium text-gray-800">
                    {review.customer_message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    Quality score: {review.quality_score ?? "N/A"}
                  </p>
                </button>
              ))
            )}

          </div>
        </div>

        {/* REVIEW DETAILS */}

        <div className="rounded-xl border border-gray-200 bg-white xl:col-span-8">

          {!selectedReview ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center text-gray-400">
              <FileText size={40} />
              <p className="mt-3 text-sm">
                Select a review to inspect its details.
              </p>
            </div>
          ) : (
            <div className="space-y-6 p-5 sm:p-6">

              {/* DETAILS HEADER */}

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Review #{selectedReview.id}
                  </p>

                  <h2 className="mt-1 text-lg font-bold text-gray-900">
                    Response Evaluation
                  </h2>
                </div>

                <StatusBadge status={selectedReview.status} />
              </div>

              {/* CUSTOMER MESSAGE */}

              <section>
                <div className="mb-2 flex items-center gap-2">
                  <MessageSquare size={17} className="text-indigo-600" />
                  <h3 className="text-sm font-semibold text-gray-800">
                    Customer Message
                  </h3>
                </div>

                <div className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                  {selectedReview.customer_message}
                </div>
              </section>

              {/* QUALITY SCORE */}

              <section className="grid grid-cols-2 gap-4">

                <div className="rounded-lg border border-gray-100 p-4">
                  <p className="text-xs text-gray-500">
                    Quality Score
                  </p>

                  <p className="mt-1 text-2xl font-bold text-gray-900">
                    {selectedReview.quality_score ?? "N/A"}
                    {selectedReview.quality_score != null && (
                      <span className="text-sm text-gray-400"> / 100</span>
                    )}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-100 p-4">
                  <p className="text-xs text-gray-500">
                    Quality Decision
                  </p>

                  <p className="mt-2 text-sm font-semibold text-gray-900">
                    {selectedReview.quality_decision}
                  </p>
                </div>

              </section>

              {/* GENERATED RESPONSE */}

              <section>
                <div className="mb-2 flex items-center gap-2">
                  <ShieldCheck size={17} className="text-indigo-600" />
                  <h3 className="text-sm font-semibold text-gray-800">
                    AI Generated Response
                  </h3>
                </div>

                <textarea
                  value={editedResponse}
                  onChange={(e) => setEditedResponse(e.target.value)}
                  disabled={selectedReview.status !== "Pending" || processing}
                  rows={6}
                  className="w-full resize-y rounded-lg border border-gray-200 p-4 text-sm leading-6 outline-none focus:border-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
                  placeholder="Review and edit the AI-generated response..."
                />
              </section>

              {/* REVIEWER FEEDBACK */}

              <section>
                <h3 className="mb-2 text-sm font-semibold text-gray-800">
                  Reviewer Feedback
                </h3>

                <textarea
                  value={reviewerFeedback}
                  onChange={(e) => setReviewerFeedback(e.target.value)}
                  disabled={selectedReview.status !== "Pending" || processing}
                  rows={3}
                  className="w-full resize-y rounded-lg border border-gray-200 p-4 text-sm outline-none focus:border-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
                  placeholder="Add feedback or explain your decision..."
                />
              </section>

              {/* ACTIONS */}

              {selectedReview.status === "Pending" ? (
                <div className="flex flex-col justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">

                  <button
                    onClick={() => handleDecision("reject")}
                    disabled={processing}
                    className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <XCircle size={17} />
                    {processing ? "Processing..." : "Reject"}
                  </button>

                  <button
                    onClick={() => handleDecision("approve")}
                    disabled={processing}
                    className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle2 size={17} />
                    {processing ? "Processing..." : "Approve Response"}
                  </button>

                </div>
              ) : (
                <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
                  This review has already been processed.
                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
}


// =====================================
// STAT CARD
// =====================================

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <span className="text-indigo-600">{icon}</span>
      </div>

      <p className="mt-3 text-2xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}


// =====================================
// STATUS BADGE
// =====================================

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Approved: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}
