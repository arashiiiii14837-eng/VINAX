
require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const { Server } = require("socket.io");

const authRoutes = require("./auth");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.get("/", (req, res) => {
  res.json({
    name: "VINAX",
    message: "VINAX Server is running!",
    version: "1.0.0"
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    service: "VINAX"
  });
});

io.on("connection", (socket) => {
  console.log("A user connected");

  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`VINAX server running on port ${PORT}`);
});
