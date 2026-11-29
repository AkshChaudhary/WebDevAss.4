require("dotenv").config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./src/config/db");
const { initializeSocket } = require("./src/sockets");
const { eventBus } = require("./src/events/eventBus");
const authRoutes = require("./src/routes/authRoutes");
const noteRoutes = require("./src/routes/noteRoutes");
const adminRoutes = require("./src/routes/adminRoutes");

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => res.json({
  success: true, message: "Secure Connect API is running", timestamp: new Date().toISOString()
}));
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/admin", adminRoutes);
app.use(express.static(path.join(__dirname, "public")));
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
app.use((err, req, res, next) => {
  console.error("[ERROR]", err.message);
  res.status(err.status || 500).json({ success: false, message: err.status ? err.message : "Internal server error" });
});

async function start() {
  try {
    await connectDB();
    const io = initializeSocket(server);
    app.set("io", io);
    eventBus.on("note:created", ({ note, userId }) => console.log(`[EVENT] note:created | user=${userId} | note=${note._id}`));
    eventBus.on("note:updated", ({ note, userId }) => console.log(`[EVENT] note:updated | user=${userId} | note=${note._id}`));
    eventBus.on("note:deleted", ({ noteId, userId }) => console.log(`[EVENT] note:deleted | user=${userId} | note=${noteId}`));
    server.listen(PORT, () => {
      console.log(`\nSecure Connect server running at http://localhost:${PORT}`);
      console.log(`API health check: http://localhost:${PORT}/api/health`);
      console.log("Socket.IO real-time service is ready.\n");
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}
start();
