
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // ورود به اتاق گفتگو
  socket.on("join_room", (roomId) => {
    if (
      typeof roomId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(roomId)
    ) {
      return;
    }

    socket.join(roomId);
  });

  // دریافت و ارسال پیام
  socket.on("send_message", (message) => {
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

    io.to(message.roomId).emit("receive_message", {
      text: message.text.trim(),
      senderId: socket.id,
      createdAt: new Date().toISOString()
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});
