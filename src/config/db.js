const mongoose = require("mongoose");
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing. Create .env from .env.example.");
  await mongoose.connect(uri);
  console.log(`[DB] MongoDB connected: ${mongoose.connection.name}`);
}
module.exports = connectDB;
