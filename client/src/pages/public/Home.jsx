
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const Home = () => {
  const { user, logout } = useAuth();

  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get dashboard path based on user role
  const dashboardPath =
    user?.role === "admin" ? "/admin" : "/customer";

  // Fetch published blogs
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await API.get("/blogs/published");

        setBlogs(response.data.blogs || []);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load blogs. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Search blogs
  const filteredBlogs = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return blogs.filter(
      (blog) =>
        blog.title?.toLowerCase().includes(searchValue) ||
        blog.author?.name?.toLowerCase().includes(searchValue) ||
        blog.category?.name?.toLowerCase().includes(searchValue)
    );
  }, [blogs, search]);

  // Image URL
  const getImageUrl = (image) => {
    if (!image) return null;

    if (image.startsWith("http")) return image;

    return `http://localhost:5000${image}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            BlogSpace
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Dashboard
                </Link>

                <button
                  onClick={logout}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-700 to-indigo-700 px-5 py-20 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-100">
            Welcome to BlogSpace
          </p>

          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Discover Stories, Ideas and Knowledge
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg">
            Explore interesting articles, learn something new and discover
            different perspectives from our community of writers.
          </p>

          {!user && (
            <Link
              to="/register"
              className="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-semibold text-blue-700 hover:bg-blue-50"
            >
              Start Writing
            </Link>
          )}
        </div>
      </section>

      {/* Blogs Section */}
      <main className="mx-auto max-w-7xl px-5 py-14">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">
              Latest Blogs
            </h2>

            <p className="mt-2 text-gray-500">
              Explore the latest published stories.
            </p>
          </div>

          <div className="w-full sm:max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blogs, authors or categories..."
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center text-gray-500">
            Loading blogs...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-lg bg-red-50 p-5 text-center text-red-600">
            {error}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filteredBlogs.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white py-20 text-center">
            <h3 className="text-xl font-semibold text-gray-800">
              No blogs found
            </h3>

            <p className="mt-2 text-gray-500">
              {search
                ? "Try searching with another keyword."
                : "There are no published blogs yet. Check back later."}
            </p>
          </div>
        )}

        {/* Blog Cards */}
        {!loading && !error && filteredBlogs.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBlogs.map((blog) => (
              <article
                key={blog._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                {/* Cover Image */}
                {blog.coverImage ? (
                  <img
                    src={getImageUrl(blog.coverImage)}
                    alt={blog.title}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-gray-100 text-gray-400">
                    No cover image
                  </div>
                )}

                <div className="p-5">
                  {/* Category */}
                  <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {blog.category?.name || "Uncategorized"}
                  </span>

                  {/* Title */}
                  <h3 className="mt-4 line-clamp-2 text-xl font-bold text-gray-800">
                    {blog.title}
                  </h3>

                  {/* Content Preview */}
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-500">
                    {blog.content}
                  </p>

                  {/* Author and Date */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {blog.author?.name || "Unknown author"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <Link
                      to={`/blogs/${blog._id}`}
                      className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Read More →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-7 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} BlogSpace. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;
