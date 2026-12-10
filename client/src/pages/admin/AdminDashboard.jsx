
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";

const AdminDashboard = () => {
  const [blogs, setBlogs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const [blogsResponse, requestsResponse, customersResponse] =
          await Promise.all([
            API.get("/blogs/all"),
            API.get("/requests"),
            API.get("/auth/customers"),
          ]);

        setBlogs(blogsResponse.data.blogs || []);
        setRequests(requestsResponse.data.requests || []);
        setCustomers(customersResponse.data.customers || []);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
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
    {
      title: "Total Blogs",
      count: totalBlogs,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Approved Blogs",
      count: approvedBlogs,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Pending Blogs",
      count: pendingBlogs,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      title: "Rejected Blogs",
      count: rejectedBlogs,
      color: "bg-red-100 text-red-700",
    },
    {
      title: "Draft Blogs",
      count: draftBlogs,
      color: "bg-gray-100 text-gray-700",
    },
    {
      title: "Total Customers",
      count: customers.length,
      color: "bg-purple-100 text-purple-700",
    },
  ];

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading admin dashboard...
      </div>
    );
  }

  const recentRequests = [...requests]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Admin Dashboard
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor blogs, customers, and publishing requests.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">
              {stat.title}
            </p>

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

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/admin/blog-requests"
            className="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
          >
            <h3 className="font-semibold text-gray-800">
              Manage Blog Requests
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Review and approve or reject submitted blogs.
            </p>
            <p className="mt-4 text-sm font-medium text-blue-600">
              {pendingBlogs} pending blogs →
            </p>
          </Link>

          <Link
            to="/admin/blogs"
            className="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
          >
            <h3 className="font-semibold text-gray-800">
              Manage All Blogs
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              View all blogs and their publishing statuses.
            </p>
            <p className="mt-4 text-sm font-medium text-blue-600">
              View Blogs →
            </p>
          </Link>

          <Link
            to="/admin/categories"
            className="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
          >
            <h3 className="font-semibold text-gray-800">
              Manage Categories
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Create and manage blog categories.
            </p>
            <p className="mt-4 text-sm font-medium text-blue-600">
              Manage Categories →
            </p>
          </Link>
        </div>
      </div>

      {/* Recent Requests */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Recent Blog Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Latest publishing requests from customers.
            </p>
          </div>

          <Link
            to="/admin/blog-requests"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View All
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            No blog requests available.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-3 font-medium">
                    Blog Title
                  </th>
                  <th className="px-5 py-3 font-medium">
                    Customer
                  </th>
                  <th className="px-5 py-3 font-medium">
                    Request Date
                  </th>
                  <th className="px-5 py-3 font-medium">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {recentRequests.map((request) => (
                  <tr key={request._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {request.blog?.title || "Blog unavailable"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {request.requestedBy?.name || "Unknown"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                          request.status === "approved"
                            ? "bg-green-100 text-green-700"
                            : request.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {request.status}
                      </span>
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

export default AdminDashboard;
