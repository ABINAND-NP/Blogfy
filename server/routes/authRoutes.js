
import express from "express";

import {
  registerUser,
  loginUser,
  getMe,
  getCustomers,
  updateCustomerStatus,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Customer registration
router.post("/register", registerUser);

// Admin and customer login
router.post("/login", loginUser);

// Get logged-in user details
router.get("/me", protect, getMe);

// Admin: Manage customers
router.get("/customers", protect, adminOnly, getCustomers);
router.put("/customers/:id/status", protect, adminOnly, updateCustomerStatus);

export default router;
