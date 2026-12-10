
import express from "express";

import {
  submitBlogRequest,
  getAllRequests,
  getMyRequests,
  approveRequest,
  rejectRequest,
} from "../controllers/requestController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Customer: Submit blog for approval
router.post("/", protect, submitBlogRequest);

// Customer: Get own requests
router.get("/my-requests", protect, getMyRequests);

// Admin: Get all blog requests
router.get("/", protect, adminOnly, getAllRequests);

// Admin: Approve blog request
router.put("/:id/approve", protect, adminOnly, approveRequest);

// Admin: Reject blog request
router.put("/:id/reject", protect, adminOnly, rejectRequest);

export default router;
