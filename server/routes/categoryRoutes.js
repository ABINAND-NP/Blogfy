
import express from "express";

import {
  createCategory,
  getCategories,
  getAllCategories,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public: Get all active categories
router.get("/", getCategories);

// Admin: Get all categories (active and inactive)
router.get("/all", protect, adminOnly, getAllCategories);

// Admin: Create category
router.post("/", protect, adminOnly, createCategory);

// Admin: Update category
router.put("/:id", protect, adminOnly, updateCategory);

// Admin: Delete category
router.delete("/:id", protect, adminOnly, deleteCategory);

export default router;
