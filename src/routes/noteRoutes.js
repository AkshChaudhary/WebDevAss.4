const express = require("express");
const mongoose = require("mongoose");
const Note = require("../models/Note");
const { protect } = require("../middleware/auth");
const { eventBus } = require("../events/eventBus");
const router = express.Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const notes = await Note.find({ user:req.user._id }).sort({ updatedAt:-1 });
    res.json({ success:true, count:notes.length, notes });
  } catch (error) { next(error); }
});
router.post("/", async (req, res, next) => {
  try {
    const { title, content="" } = req.body;
    if (!title || !String(title).trim()) return res.status(400).json({ success:false, message:"Note title is required." });
    const note = await Note.create({ title, content, user:req.user._id });
    eventBus.emit("note:created", { note, userId:req.user._id.toString() });
    req.app.get("io").to(`user:${req.user._id}`).emit("note:created", note);
    res.status(201).json({ success:true, message:"Note created.", note });
  } catch (error) { next(error); }
});
router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success:false, message:"Invalid note id." });
    const updates = {};
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.content !== undefined) updates.content = req.body.content;
    const note = await Note.findOneAndUpdate({ _id:req.params.id, user:req.user._id }, updates, { new:true, runValidators:true });
    if (!note) return res.status(404).json({ success:false, message:"Note not found." });
    eventBus.emit("note:updated", { note, userId:req.user._id.toString() });
    req.app.get("io").to(`user:${req.user._id}`).emit("note:updated", note);
    res.json({ success:true, message:"Note updated.", note });
  } catch (error) { next(error); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success:false, message:"Invalid note id." });
    const note = await Note.findOneAndDelete({ _id:req.params.id, user:req.user._id });
    if (!note) return res.status(404).json({ success:false, message:"Note not found." });
    eventBus.emit("note:deleted", { noteId:req.params.id, userId:req.user._id.toString() });
    req.app.get("io").to(`user:${req.user._id}`).emit("note:deleted", { id:req.params.id });
    res.json({ success:true, message:"Note deleted." });
  } catch (error) { next(error); }
});
module.exports = router;
