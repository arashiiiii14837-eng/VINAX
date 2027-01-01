
socket.on("send_message", async (message, callback) => {
  try {
    if (
      !message ||
      typeof message.roomId !== "string" ||
      typeof message.text !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(message.roomId) ||
      !message.text.trim() ||
      message.text.length > 4000
    ) {
      return callback?.({ error: "Invalid message" });
    }

    // بررسی عضویت فرستنده
    const { data: membership, error: memberError } =
      await supabase
        .from("conversation_members")
        .select("conversation_id")
        .eq("conversation_id", message.roomId)
        .eq("user_id", socket.user.id)
        .maybeSingle();

    if (memberError || !membership) {
      return callback?.({ error: "Access denied" });
    }

    // ذخیره پیام
    const { data: savedMessage, error } = await supabase
      .from("messages")
      .insert({
        room_id: message.roomId,
        sender_id: socket.user.id,
        message: message.text.trim()
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    // ارسال پیام ذخیره شده به اعضای اتاق
    io.to(message.roomId).emit("receive_message", savedMessage);

    callback?.({
      success: true,
      message: savedMessage
    });

  } catch (error) {
    console.error("Send message error:", error.message);

    callback?.({
      error: "Message could not be sent"
    });
  }
});
