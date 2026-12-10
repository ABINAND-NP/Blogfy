
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";

const CustomerDashboard = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMyBlogs = async () => {
      try {
        const response = await API.get("/blogs/my-blogs");
        setBlogs(response.data.blogs || []);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to load your blogs."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyBlogs();
  }, []);

  const totalBlogs = blogs.length;
  const approvedBlogs = blogs.filter(
    (blog) => blog.status === "approved"
  ).length;
  const pendingBlogs = blogs.filter(
    (blog) => blog.status === "pending"
  ).length;
  const rejectedBlogs = blogs.filter(
    (blog) => blog.status === "rejected"
  ).length;
  const draftBlogs = blogs.filter(
    (blog) => blog.status === "draft"
  ).length;

  const stats = [
    { title: "Total Blogs", count: totalBlogs, color: "bg-blue-100 text-blue-700" },
    { title: "Approved", count: approvedBlogs, color: "bg-green-100 text-green-700" },
    { title: "Pending", count: pendingBlogs, color: "bg-yellow-100 text-yellow-700" },
    { title: "Rejected", count: rejectedBlogs, color: "bg-red-100 text-red-700" },
    { title: "Drafts", count: draftBlogs, color: "bg-gray-100 text-gray-700" },
  ];

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Customer Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your blogs and track their publishing status.
          </p>
        </div>

        <Link
          to="/customer/create-blog"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-blue-700"
        >
          + Create New Blog
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{stat.title}</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-800">
              {stat.count}
            </h2>
            <span
              className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium ${stat.color}`}
            >
              {stat.title}
            </span>
          </div>
        ))}
      </div>

      {/* Recent Blogs */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-800">
            My Recent Blogs
          </h2>

          <Link
            to="/customer/blogs"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View All
          </Link>
        </div>

        {blogs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-gray-600">You haven't created any blogs yet.</p>
            <Link
              to="/customer/create-blog"
              className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
            >
              Create your first blog
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-3 font-medium">Blog Title</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Created</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {blogs.slice(0, 5).map((blog) => (
                  <tr key={blog._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {blog.title}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {blog.category?.name || "Uncategorized"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          blog.status === "approved"
                            ? "bg-green-100 text-green-700"
                            : blog.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : blog.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {blog.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(blog.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
