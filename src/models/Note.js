const mongoose = require("mongoose");
const noteSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  content: { type: String, default: "", trim: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
}, { timestamps: true });
module.exports = mongoose.model("Note", noteSchema);
