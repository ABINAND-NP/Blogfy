
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../../api/axios";

const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "",
  });

  const [categories, setCategories] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingType, setSavingType] = useState("");
  const [error, setError] = useState("");

  // Fetch blog and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [blogResponse, categoryResponse] = await Promise.all([
          API.get(`/blogs/${id}`),
          API.get("/categories"),
        ]);

        const blog = blogResponse.data.blog;

        if (!blog) {
          throw new Error("Blog not found.");
        }

        if (blog.status === "pending") {
          throw new Error(
            "This blog is awaiting admin review and cannot be edited."
          );
        }

        setFormData({
          title: blog.title || "",
          content: blog.content || "",
          category: blog.category?._id || blog.category || "",
        });

        setCurrentImage(blog.coverImage || "");
        setCategories(categoryResponse.data.categories || []);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            error.message ||
            "Failed to load blog details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setCoverImage(file);

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPreview(URL.createObjectURL(file));
  };

  // Update blog (and optionally send publish request to admin)
  const saveBlog = async (sendRequest = false) => {
    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Please enter the blog title and content.");
      return;
    }

    if (!formData.category) {
      setError("Please select a category.");
      return;
    }

    try {
      setSaving(true);
      setSavingType(sendRequest ? "request" : "draft");
      setError("");

      const data = new FormData();

      data.append("title", formData.title.trim());
      data.append("content", formData.content.trim());
      data.append("category", formData.category);

      if (coverImage) {
        data.append("coverImage", coverImage);
      }

      await API.put(`/blogs/${id}`, data);

      if (sendRequest) {
        await API.post("/requests", { blogId: id });
        navigate("/customer/blogs", {
          state: { message: "Blog updated and publish request sent to admin." },
        });
      } else {
        navigate("/customer/blogs", {
          state: { message: "Blog updated successfully. It is now saved as a draft." },
        });
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          (sendRequest
            ? "Failed to send publish request."
            : "Failed to update blog.")
      );
    } finally {
      setSaving(false);
      setSavingType("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveBlog(false);
  };

  const imageUrl = (image) => {
    if (!image) return "";
    return image.startsWith("http")
      ? image
      : `http://localhost:5000${image}`;
  };

  // Loading
  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading blog details...
      </div>
    );
  }

  // Error while loading
  if (error && !formData.title) {
    return (
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-8 text-center">
        <p className="text-red-600">{error}</p>
        <Link
          to="/customer/blogs"
          className="inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Back to My Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/customer/blogs"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to My Blogs
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-gray-800">
          Edit Blog
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Update your blog details and save your changes.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        {/* Title */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Blog Title *
          </label>

          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            maxLength={150}
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Category */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Category *
          </label>

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Select a category</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Existing / New Cover Image */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Cover Image
          </label>

          {(preview || currentImage) && (
            <div className="mb-4">
              <img
                src={preview || imageUrl(currentImage)}
                alt="Blog cover"
                className="h-56 w-full rounded-lg object-cover"
              />

              <p className="mt-2 text-xs text-gray-500">
                {preview
                  ? "New image preview"
                  : "Current cover image"}
              </p>
            </div>
          )}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            className="w-full rounded-lg border border-gray-300 p-3 text-sm"
          />

          <p className="mt-1 text-xs text-gray-500">
            Select a new image to replace the current one. JPG, PNG or WEBP, maximum 5 MB.
          </p>
        </div>

        {/* Content */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Blog Content *
          </label>

          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            rows={12}
            required
            className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Buttons */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
          <Link
            to="/customer/blogs"
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving || categories.length === 0}
            className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving && savingType === "draft" ? "Updating..." : "Update Blog"}
          </button>

          <button
            type="button"
            onClick={() => saveBlog(true)}
            disabled={saving || categories.length === 0}
            className="rounded-lg bg-green-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving && savingType === "request"
              ? "Sending..."
              : "Update & Send Request"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditBlog;
