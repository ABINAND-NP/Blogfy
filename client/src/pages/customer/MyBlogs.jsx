
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import API from "../../api/axios";

const MyBlogs = () => {
  const location = useLocation();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");
  const [deletingId, setDeletingId] = useState(null);
  const [requestingId, setRequestingId] = useState(null);

  const fetchMyBlogs = async () => {
    try {
      setLoading(true);
      const response = await API.get("/blogs/my-blogs");
      setBlogs(response.data.blogs || []);
      setError("");
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to load your blogs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBlogs();
  }, []);

  const handleDelete = async (blogId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(blogId);
      setError("");
      setSuccess("");
      await API.delete(`/blogs/${blogId}`);

      setBlogs((prevBlogs) =>
        prevBlogs.filter((blog) => blog._id !== blogId)
      );
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to delete blog."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendRequest = async (blogId) => {
    try {
      setRequestingId(blogId);
      setError("");
      setSuccess("");

      await API.post("/requests", { blogId });

      setBlogs((prevBlogs) =>
        prevBlogs.map((blog) =>
          blog._id === blogId ? { ...blog, status: "pending" } : blog
        )
      );
      setSuccess("Publish request sent to admin successfully.");
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to send publish request."
      );
    } finally {
      setRequestingId(null);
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
        Loading your blogs...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            My Blogs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage all the blogs you have created.
          </p>
        </div>

        <Link
          to="/customer/create-blog"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-blue-700"
        >
          + Create New Blog
        </Link>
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

      {/* Blog Count */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <p className="text-sm text-gray-500">Total Blogs</p>
        <p className="mt-1 text-2xl font-bold text-gray-800">
          {blogs.length}
        </p>
      </div>

      {/* Blog List */}
      {blogs.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-gray-800">
            No blogs found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            You haven't created any blogs yet.
          </p>

          <Link
            to="/customer/create-blog"
            className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Create Your First Blog
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-medium">Blog</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Created Date</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {blogs.map((blog) => (
                  <tr key={blog._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {blog.coverImage ? (
                          <img
                            src={
                              blog.coverImage.startsWith("http")
                                ? blog.coverImage
                                : `http://localhost:5000${blog.coverImage}`
                            }
                            alt={blog.title}
                            className="h-12 w-16 rounded-md object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 items-center justify-center rounded-md bg-gray-100 text-xs text-gray-400">
                            No Image
                          </div>
                        )}

                        <span className="font-medium text-gray-800">
                          {blog.title}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {blog.category?.name || "Uncategorized"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                          blog.status
                        )}`}
                      >
                        {blog.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(blog.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {(blog.status === "draft" || blog.status === "rejected") && (
                          <button
                            type="button"
                            onClick={() => handleSendRequest(blog._id)}
                            disabled={
                              requestingId === blog._id ||
                              deletingId === blog._id
                            }
                            className="font-medium text-green-600 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {requestingId === blog._id
                              ? "Sending..."
                              : "Send Request"}
                          </button>
                        )}

                        <Link
                          to={`/customer/edit-blog/${blog._id}`}
                          className="font-medium text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </Link>

                        <button
                          onClick={() => handleDelete(blog._id)}
                          disabled={
                            deletingId === blog._id ||
                            requestingId === blog._id
                          }
                          className="font-medium text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === blog._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBlogs;
