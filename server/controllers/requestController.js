
import BlogRequest from "../models/BlogRequest.js";
import Blog from "../models/Blog.js";

// CUSTOMER: SUBMIT BLOG FOR APPROVAL
export const submitBlogRequest = async (req, res) => {
  try {
    const { blogId } = req.body;

    if (!blogId) {
      return res.status(400).json({
        success: false,
        message: "Blog ID is required",
      });
    }

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Check blog ownership
    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only submit your own blogs",
      });
    }

    // Only draft or rejected blogs can be submitted
    if (!["draft", "rejected"].includes(blog.status)) {
      return res.status(400).json({
        success: false,
        message: "This blog cannot be submitted for approval",
      });
    }

    // Check whether an existing request is pending
    const pendingRequest = await BlogRequest.findOne({
      blog: blogId,
      status: "pending",
    });

    if (pendingRequest) {
      return res.status(400).json({
        success: false,
        message: "A request is already pending for this blog",
      });
    }

    const request = await BlogRequest.create({
      blog: blog._id,
      requestedBy: req.user._id,
      status: "pending",
    });

    // Update blog status
    blog.status = "pending";
    await blog.save();

    return res.status(201).json({
      success: true,
      message: "Blog submitted for approval successfully",
      request,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADMIN: GET ALL BLOG REQUESTS
export const getAllRequests = async (req, res) => {
  try {
    const requests = await BlogRequest.find()
      .populate({
        path: "blog",
        populate: { path: "category", select: "name" },
      })
      .populate("requestedBy", "name email")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CUSTOMER: GET MY BLOG REQUESTS
export const getMyRequests = async (req, res) => {
  try {
    const requests = await BlogRequest.find({
      requestedBy: req.user._id,
    })
      .populate({
        path: "blog",
        select: "title status coverImage category",
        populate: { path: "category", select: "name" },
      })
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADMIN: APPROVE BLOG REQUEST
export const approveRequest = async (req, res) => {
  try {
    const request = await BlogRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Blog request not found",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request has already been reviewed",
      });
    }

    const blog = await Blog.findById(request.blog);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Associated blog not found",
      });
    }

    // Update request
    request.status = "approved";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.adminComment = req.body.adminComment || "";

    // Update blog
    blog.status = "approved";

    await Promise.all([request.save(), blog.save()]);

    return res.status(200).json({
      success: true,
      message: "Blog approved and published successfully",
      request,
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADMIN: REJECT BLOG REQUEST
export const rejectRequest = async (req, res) => {
  try {
    const request = await BlogRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Blog request not found",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request has already been reviewed",
      });
    }

    const blog = await Blog.findById(request.blog);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Associated blog not found",
      });
    }

    const { adminComment } = req.body;

    if (!adminComment || !adminComment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a reason for rejection",
      });
    }

    // Update request
    request.status = "rejected";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.adminComment = adminComment.trim();

    // Update blog
    blog.status = "rejected";

    await Promise.all([request.save(), blog.save()]);

    return res.status(200).json({
      success: true,
      message: "Blog request rejected",
      request,
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CUSTOMER: DELETE MY BLOG REQUEST
export const deleteMyRequest = async (req, res) => {
  try {
    const request = await BlogRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Blog request not found",
      });
    }

    if (request.requestedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own requests",
      });
    }

    if (request.status === "pending") {
      const blog = await Blog.findById(request.blog);
      if (blog && blog.status === "pending") {
        blog.status = "draft";
        await blog.save();
      }
    }

    await request.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Blog request deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
