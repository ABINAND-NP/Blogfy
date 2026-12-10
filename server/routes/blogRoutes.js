
import express from "express";

import {
  createBlog,
  getMyBlogs,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  getPublishedBlogs,
  getPublishedBlogById,
} from "../controllers/blogController.js";

import upload from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Customer routes
router.post("/", protect, upload.single("coverImage"), createBlog);

router.get("/my-blogs", protect, getMyBlogs);

router.put("/:id", protect, upload.single("coverImage"), updateBlog);

router.delete("/:id", protect, deleteBlog);

// Admin routes
router.get("/all", protect, adminOnly, getAllBlogs);

// Public routes
router.get("/published", getPublishedBlogs);
router.get("/published/:id", getPublishedBlogById);

// Single blog
router.get("/:id", getBlogById);



export default router;
