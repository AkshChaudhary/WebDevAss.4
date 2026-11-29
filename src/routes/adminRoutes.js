const express = require("express");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { authorizeRoles } = require("../middleware/authorize");
const router = express.Router();

// Example RBAC-only endpoint. Only users with the admin role can access it.
router.get("/users", protect, authorizeRoles("admin"), async (req, res, next) => {
  try {
    const users = await User.find().select("name email role createdAt");
    res.json({ success: true, count: users.length, users });
  } catch (error) { next(error); }
});
module.exports = router;
