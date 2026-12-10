
import { Link } from "react-router-dom";

const BlogCard = ({ blog, showStatus = false }) => {
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) return image;

    return `http://localhost:5000${image}`;
  };

  const getStatusStyle = (status) => {
    const styles = {
      draft: "bg-gray-100 text-gray-700",
      pending: "bg-yellow-100 text-yellow-700",
      approved: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">

      {/* Cover Image */}
      {blog.coverImage ? (
        <img
          src={getImageUrl(blog.coverImage)}
          alt={blog.title}
          className="h-52 w-full object-cover"
        />
      ) : (
        <div className="flex h-52 items-center justify-center bg-gray-100 text-sm text-gray-400">
          No cover image
        </div>
      )}

      {/* Blog Information */}
      <div className="p-5">

        {/* Category and Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {blog.category?.name || "Uncategorized"}
          </span>

          {showStatus && blog.status && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                blog.status
              )}`}
            >
              {blog.status}
            </span>
          )}
        </div>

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
              {blog.createdAt
                ? new Date(blog.createdAt).toLocaleDateString("en-IN")
                : "Date unavailable"}
            </p>
          </div>

          {/* Read More */}
          <Link
            to={`/blogs/${blog._id}`}
            className="shrink-0 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Read More →
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
