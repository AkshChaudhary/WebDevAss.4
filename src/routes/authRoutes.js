const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const router = express.Router();
const createToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });

router.post("/signup", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success:false, message:"Name, email and password are required." });
    if (String(password).length < 6) return res.status(400).json({ success:false, message:"Password must be at least 6 characters." });
    const normalizedEmail = String(email).toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ success:false, message:"An account with this email already exists." });
    const user = await User.create({ name, email:normalizedEmail, password:await bcrypt.hash(password, 12) });
    res.status(201).json({ success:true, message:"Account created successfully.", token:createToken(user._id),
      user:{ id:user._id, name:user.name, email:user.email } });
  } catch (error) { next(error); }
});
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success:false, message:"Email and password are required." });
    const user = await User.findOne({ email:String(email).toLowerCase().trim() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ success:false, message:"Invalid email or password." });
    res.json({ success:true, message:"Login successful.", token:createToken(user._id),
      user:{ id:user._id, name:user.name, email:user.email } });
  } catch (error) { next(error); }
});
router.get("/me", protect, (req, res) => res.json({ success:true,
  user:{ id:req.user._id, name:req.user.name, email:req.user.email } }));
module.exports = router;
