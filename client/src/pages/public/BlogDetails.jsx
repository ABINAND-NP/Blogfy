
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../../api/axios";

const BlogDetails = () => {
  const { id } = useParams();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch published blog details
  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/blogs/published/${id}`);

        setBlog(response.data.blog);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load this blog."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  // Get image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) return image;

    return `http://localhost:5000${image}`;
  };

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading blog...</p>
      </div>
    );
  }

  // Error
  if (error || !blog) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-5">
        <h2 className="text-2xl font-bold text-gray-800">
          Blog Not Found
        </h2>

        <p className="mt-3 text-gray-500">
          {error || "This blog may have been removed or is not available."}
        </p>

        <Link
          to="/"
          className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            BlogSpace
          </Link>

          <Link
            to="/"
            className="text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            ← All Blogs
          </Link>
        </div>
      </nav>

      {/* Blog Content */}
      <main className="mx-auto max-w-4xl px-5 py-10">
        <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          {/* Cover Image */}
          {blog.coverImage && (
            <img
              src={getImageUrl(blog.coverImage)}
              alt={blog.title}
              className="max-h-[450px] w-full object-cover"
            />
          )}

          <div className="p-6 sm:p-10">
            {/* Category */}
            <span className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-700">
              {blog.category?.name || "Uncategorized"}
            </span>

            {/* Title */}
            <h1 className="mt-5 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
              {blog.title}
            </h1>

            {/* Author and Date */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-gray-100 pb-6 text-sm text-gray-500">
              <p>
                By{" "}
                <span className="font-semibold text-gray-800">
                  {blog.author?.name || "Unknown author"}
                </span>
              </p>

              <p>
                Published on{" "}
                {new Date(blog.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            {/* Full Blog Content */}
            <div className="mt-8 whitespace-pre-wrap break-words text-base leading-8 text-gray-700">
              {blog.content}
            </div>
          </div>
        </article>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <Link
            to="/"
            className="inline-block rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 hover:bg-gray-100"
          >
            ← Back to All Blogs
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} BlogSpace. All rights reserved.
      </footer>
    </div>
  );
};

export default BlogDetails;
