
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../api/axios";

const CreateBlog = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "",
  });

  const [categories, setCategories] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [submittingType, setSubmittingType] = useState("");
  const [savedBlogId, setSavedBlogId] = useState(null);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch active categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await API.get("/categories");
        setCategories(response.data.categories || []);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to load categories."
        );
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Handle text and select inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setSavedBlogId(null);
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
    setSavedBlogId(null);
    setCoverImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // Submit blog (save as draft or send publish request to admin)
  const submitBlog = async (sendRequest = false) => {
    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Please enter the blog title and content.");
      return;
    }

    if (!formData.category) {
      setError("Please select a category.");
      return;
    }

    try {
      setLoading(true);
      setSubmittingType(sendRequest ? "request" : "draft");
      setError("");
      setSuccess("");

      let blogId = savedBlogId;

      if (!blogId) {
        const data = new FormData();

        data.append("title", formData.title.trim());
        data.append("content", formData.content.trim());
        data.append("category", formData.category);

        if (coverImage) {
          data.append("coverImage", coverImage);
        }

        const response = await API.post("/blogs", data);
        blogId = response.data?.blog?._id;
        setSavedBlogId(blogId);
      }

      if (sendRequest) {
        await API.post("/requests", { blogId });
        setSuccess("Blog created and publish request sent to admin.");
      } else {
        setSuccess("Blog saved successfully as draft.");
      }

      setTimeout(() => {
        navigate("/customer/blogs");
      }, 1000);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          (sendRequest
            ? "Failed to send publish request."
            : "Failed to create blog.")
      );
    } finally {
      setLoading(false);
      setSubmittingType("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitBlog(false);
  };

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
          Create New Blog
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Write your blog and save it as a draft before submitting it for approval.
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
            placeholder="Enter your blog title"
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
            disabled={categoriesLoading}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">
              {categoriesLoading
                ? "Loading categories..."
                : "Select a category"}
            </option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>

          {!categoriesLoading && categories.length === 0 && (
            <p className="mt-2 text-sm text-red-500">
              No active categories available. Please contact the admin.
            </p>
          )}
        </div>

        {/* Cover Image */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Cover Image
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            className="w-full rounded-lg border border-gray-300 p-3 text-sm"
          />

          <p className="mt-1 text-xs text-gray-500">
            JPG, PNG or WEBP. Maximum size: 5 MB.
          </p>

          {preview && (
            <div className="mt-4">
              <img
                src={preview}
                alt="Cover preview"
                className="h-56 w-full rounded-lg object-cover"
              />

              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(preview);
                  setPreview("");
                  setCoverImage(null);
                }}
                className="mt-2 text-sm font-medium text-red-600 hover:underline"
              >
                Remove image
              </button>
            </div>
          )}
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
            placeholder="Write your blog content here..."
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
            disabled={loading || categoriesLoading || categories.length === 0}
            className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && submittingType === "draft" ? "Saving..." : "Save as Draft"}
          </button>

          <button
            type="button"
            onClick={() => submitBlog(true)}
            disabled={loading || categoriesLoading || categories.length === 0}
            className="rounded-lg bg-green-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && submittingType === "request"
              ? "Sending..."
              : "Send Request to Admin"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBlog;
