
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join_room", (roomId) => {
    if (
      typeof roomId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(roomId)
    ) {
      return;
    }

    socket.join(roomId);
  });

  socket.on("send_message", async (message) => {
    try {
      if (
        !message ||
        typeof message.roomId !== "string" ||
        typeof message.text !== "string" ||
        !/^[a-zA-Z0-9_-]{1,100}$/.test(message.roomId) ||
        !message.text.trim() ||
        message.text.length > 4000
      ) {
        return;
      }

      socket.emit("message_error", {
        error: "Authentication and authorization are required before messaging."
      });

      // پیام تا زمان اضافه شدن احراز هویت ذخیره یا ارسال نمی‌شود.

    } catch (error) {
      console.error("Message error:", error.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
const { supabase } = require("./supabase");

// بررسی اعتبار توکن کاربر
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return next(new Error("Invalid authentication token"));
    }

    socket.user = {
      id: data.user.id
    };

    next();

  } catch (error) {
    next(new Error("Authentication failed"));
  }
});
