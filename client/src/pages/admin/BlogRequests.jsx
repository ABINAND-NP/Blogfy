
import { useEffect, useState } from "react";
import API from "../../api/axios";

const BlogRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminComment, setAdminComment] = useState("");
  const [modalError, setModalError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Fetch pending requests
  const fetchRequests = async () => {
    try {
      setLoading(true);

      const response = await API.get("/requests");
      const pendingRequests = (response.data.requests || []).filter(
        (request) => request.status === "pending"
      );
      setRequests(pendingRequests);
      setError("");
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to load blog requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Status styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Approve request
  const handleApprove = async (requestId, comment = "") => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this blog?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(requestId);
      setError("");
      setModalError("");
      setSuccess("");

      await API.put(`/requests/${requestId}/approve`, {
        adminComment: comment.trim(),
      });

      setSuccess("Blog approved successfully.");
      setSelectedRequest(null);
      setAdminComment("");

      setRequests((prevRequests) =>
        prevRequests.filter((request) => request._id !== requestId)
      );
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to approve blog.";
      if (selectedRequest) {
        setModalError(message);
      } else {
        setError(message);
      }
    } finally {
      setProcessingId(null);
    }
  };

  // Reject request
  const handleReject = async (requestId) => {
    if (!adminComment.trim()) {
      setModalError("Please provide feedback before rejecting the blog.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to reject this blog?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(requestId);
      setError("");
      setModalError("");
      setSuccess("");

      await API.put(`/requests/${requestId}/reject`, {
        adminComment: adminComment.trim(),
      });

      setSuccess("Blog rejected successfully.");
      setSelectedRequest(null);
      setAdminComment("");

      setRequests((prevRequests) =>
        prevRequests.filter((request) => request._id !== requestId)
      );
    } catch (error) {
      setModalError(
        error.response?.data?.message || "Failed to reject blog."
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading blog requests...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Blog Requests
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Review customer blogs and manage publishing requests.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Request Count */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">Pending Requests</p>
        <p className="text-2xl font-bold text-gray-800">
          {requests.length}
        </p>
      </div>

      {/* Requests Table */}
      {requests.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-gray-800">
            No pending requests
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            All customer blog requests have been reviewed.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-medium">Blog</th>
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Request Date</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {requests.map((request) => (
                  <tr key={request._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {request.blog?.title || "Blog unavailable"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {request.requestedBy?.name || "Unknown"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {request.blog?.category?.name || "Uncategorized"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setSelectedRequest(request);
                            setAdminComment(request.adminComment || "");
                            setModalError("");
                          }}
                          className="font-medium text-blue-600 hover:text-blue-800"
                        >
                          Review
                        </button>

                        {request.status === "pending" && request.blog && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApprove(request._id)}
                              disabled={processingId === request._id}
                              className="font-medium text-green-600 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {processingId === request._id
                                ? "Processing..."
                                : "Approve"}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRequest(request);
                                setAdminComment(request.adminComment || "");
                                setModalError("");
                              }}
                              disabled={processingId === request._id}
                              className="font-medium text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <h2 className="text-xl font-bold text-gray-800">
                Review Blog
              </h2>

              <button
                type="button"
                onClick={() => {
                  setSelectedRequest(null);
                  setAdminComment("");
                  setModalError("");
                }}
                className="text-2xl text-gray-500 hover:text-gray-800"
              >
                ×
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-5 p-6">
              {modalError && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                  {modalError}
                </div>
              )}
              {selectedRequest.blog ? (
                <>
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">
                      Blog Title
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-gray-800">
                      {selectedRequest.blog.title}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium uppercase text-gray-500">
                        Customer
                      </p>
                      <p className="mt-1 text-sm text-gray-800">
                        {selectedRequest.requestedBy?.name || "Unknown"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase text-gray-500">
                        Category
                      </p>
                      <p className="mt-1 text-sm text-gray-800">
                        {selectedRequest.blog.category?.name ||
                          "Uncategorized"}
                      </p>
                    </div>
                  </div>

                  {selectedRequest.blog.coverImage && (
                    <img
                      src={
                        selectedRequest.blog.coverImage.startsWith("http")
                          ? selectedRequest.blog.coverImage
                          : `http://localhost:5000${selectedRequest.blog.coverImage}`
                      }
                      alt={selectedRequest.blog.title}
                      className="max-h-72 w-full rounded-lg object-cover"
                    />
                  )}

                  <div>
                    <p className="mb-2 text-xs font-medium uppercase text-gray-500">
                      Blog Content
                    </p>

                    <div className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm leading-7 text-gray-700">
                      {selectedRequest.blog.content}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-red-600">
                  The blog associated with this request is unavailable.
                </p>
              )}

              {/* Admin Feedback */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Admin Feedback
                </label>

                <textarea
                  value={adminComment}
                  onChange={(e) => setAdminComment(e.target.value)}
                  rows={4}
                  disabled={selectedRequest.status !== "pending"}
                  placeholder="Enter feedback, especially if rejecting this blog..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Existing Request Feedback */}
              {selectedRequest.status !== "pending" && (
                <p className="text-xs text-gray-500">
                  This request has already been reviewed.
                </p>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 p-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setSelectedRequest(null);
                  setAdminComment("");
                  setModalError("");
                }}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>

              {selectedRequest.status === "pending" &&
                selectedRequest.blog && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleReject(selectedRequest._id)
                      }
                      disabled={processingId === selectedRequest._id}
                      className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {processingId === selectedRequest._id
                        ? "Processing..."
                        : "Reject Blog"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleApprove(selectedRequest._id, adminComment)
                      }
                      disabled={processingId === selectedRequest._id}
                      className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      {processingId === selectedRequest._id
                        ? "Processing..."
                        : "Approve Blog"}
                    </button>
                  </>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogRequests;
