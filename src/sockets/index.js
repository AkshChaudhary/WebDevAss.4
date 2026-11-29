const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
function initializeSocket(server) {
  const io = new Server(server, { cors:{ origin:process.env.CLIENT_ORIGIN || true, methods:["GET","POST"] } });
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication token required"));
      socket.userId = jwt.verify(token, process.env.JWT_SECRET).id;
      next();
    } catch (error) { next(new Error("Invalid or expired token")); }
  });
  io.on("connection", socket => {
    socket.join(`user:${socket.userId}`);
    console.log(`[SOCKET] User connected: ${socket.userId} | socket=${socket.id}`);
    socket.emit("connection:ready", { message:"Real-time connection established." });
    socket.on("client:ping", (payload, callback) => {
      if (typeof callback === "function") callback({ success:true, received:payload || null });
    });
    socket.on("disconnect", reason => console.log(`[SOCKET] User disconnected: ${socket.userId} | reason=${reason}`));
  });
  return io;
}
module.exports = { initializeSocket };
