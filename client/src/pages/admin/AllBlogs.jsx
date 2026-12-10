
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";

const AllBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch all blogs
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);

        const response = await API.get("/blogs/all");

        setBlogs(response.data.blogs || []);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to load blogs."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Filter blogs by search and status
  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesSearch =
        blog.title?.toLowerCase().includes(search.toLowerCase()) ||
        blog.author?.name?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || blog.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [blogs, search, statusFilter]);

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

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading blogs...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          All Blogs
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View and monitor all blogs submitted by customers.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row">
        <input
          type="text"
          placeholder="Search by blog title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500"
        >
          <option value="all">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Blog Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing <strong>{filteredBlogs.length}</strong> of{" "}
          <strong>{blogs.length}</strong> blogs
        </p>
      </div>

      {/* Blog Table */}
      {filteredBlogs.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-gray-800">
            No blogs found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Try changing your search or status filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-medium">Blog</th>
                  <th className="px-5 py-4 font-medium">Author</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Created</th>
                  <th className="px-5 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredBlogs.map((blog) => (
                  <tr key={blog._id} className="hover:bg-gray-50">
                    {/* Blog */}
                    <td className="px-5 py-4">
                      <div className="flex min-w-48 items-center gap-3">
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

                    {/* Author */}
                    <td className="px-5 py-4 text-gray-600">
                      {blog.author?.name || "Unknown"}
                    </td>

                    {/* Category */}
                    <td className="px-5 py-4 text-gray-600">
                      {blog.category?.name || "Uncategorized"}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                          blog.status
                        )}`}
                      >
                        {blog.status}
                      </span>
                    </td>

                    {/* Created Date */}
                    <td className="px-5 py-4 text-gray-600">
                      {new Date(blog.createdAt).toLocaleDateString()}
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4">
                      <Link
                        to={`/blogs/${blog._id}`}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        View
                      </Link>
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

export default AllBlogs;
