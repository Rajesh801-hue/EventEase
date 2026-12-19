
const express = require("express");
const router = express.Router();

const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getAdminStats,
} = require("../controllers/eventController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/", getEvents);

// Admin statistics — keep this before /:id
router.get("/admin/stats", protect, adminOnly, getAdminStats);

router.get("/:id", getEventById);
router.post("/", protect, adminOnly, createEvent);
router.put("/:id", protect, adminOnly, updateEvent);
router.delete("/:id", protect, adminOnly, deleteEvent);

module.exports = router;
