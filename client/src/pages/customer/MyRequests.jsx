
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const response = await API.get("/requests/my-requests");
        setRequests(response.data.requests || []);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to load your blog requests."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyRequests();
  }, []);

  const handleDelete = async (requestId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this request?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(requestId);
      setError("");
      setSuccess("");

      await API.delete(`/requests/${requestId}`);

      setRequests((prevRequests) =>
        prevRequests.filter((request) => request._id !== requestId)
      );
      setSuccess("Request deleted successfully.");
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to delete request."
      );
    } finally {
      setDeletingId(null);
    }
  };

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

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading your requests...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Blog Requests
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Track the publishing requests you have submitted to the admin.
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
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <p className="text-sm text-gray-500">Total Requests</p>
        <p className="mt-1 text-2xl font-bold text-gray-800">
          {requests.length}
        </p>
      </div>

      {/* Request List */}
      {requests.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-gray-800">
            No requests found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            You haven't submitted any blogs for approval yet.
          </p>

          <Link
            to="/customer/blogs"
            className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            View My Blogs
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-medium">Blog Title</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Request Date</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Admin Feedback</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {requests.map((request) => (
                  <tr key={request._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {request.blog?.title || "Blog unavailable"}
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

                    <td className="max-w-xs px-5 py-4 text-gray-600">
                      {request.status === "pending"
                        ? "Waiting for admin review"
                        : request.adminComment || "No feedback provided"}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleDelete(request._id)}
                        disabled={deletingId === request._id}
                        className="font-medium text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === request._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Information */}
      <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
        <h3 className="text-sm font-semibold text-blue-800">
          Request Status Guide
        </h3>

        <ul className="mt-2 space-y-2 text-sm text-blue-700">
          <li>
            <strong>Pending:</strong> Your blog is waiting for admin review.
          </li>
          <li>
            <strong>Approved:</strong> Your blog is approved and visible publicly.
          </li>
          <li>
            <strong>Rejected:</strong> Check the admin feedback, edit your blog, and submit it again.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default MyRequests;
