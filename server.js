const { createClient } = require("@supabase/supabase-js");const { createClient } = require("@supabase/supabase-js");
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
socket.on("get_messages", async (roomId, callback) => {
  try {
    if (
      typeof roomId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(roomId)
    ) {
      return callback?.({ error: "Invalid room ID" });
    }

    // بررسی عضویت کاربر
    const { data: membership, error: memberError } =
      await supabase
        .from("conversation_members")
        .select("conversation_id")
        .eq("conversation_id", roomId)
        .eq("user_id", socket.user.id)
        .maybeSingle();

    if (memberError || !membership) {
      return callback?.({ error: "Access denied" });
    }

    // دریافت ۵۰ پیام آخر
    const { data: messages, error } = await supabase
      .from("messages")
      .select("id, room_id, sender_id, message, created_at")
      .eq("room_id", roomId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;

    callback?.({
      success: true,
      messages: messages.reverse()
    });

  } catch (error) {
    console.error("Get messages error:", error.message);

    callback?.({
      error: "Could not load messages"
    });
  }
});
socket.on("create_conversation", async (title, callback) => {
  try {
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 100
    ) {
      return callback?.({ error: "Invalid conversation title" });
    }

    const conversationId = require("crypto")
      .randomUUID();

    const { data: conversation, error } = await supabase
      .from("conversations")
      .insert({
        id: conversationId,
        title: title.trim(),
        created_by: socket.user.id
      })
      .select()
      .single();

    if (error) throw error;

    const { error: memberError } = await supabase
      .from("conversation_members")
      .insert({
        conversation_id: conversationId,
        user_id: socket.user.id
      });

    if (memberError) throw memberError;

    await socket.join(conversationId);

    callback?.({
      success: true,
      conversation
    });

  } catch (error) {
    console.error("Create conversation:", error.message);
    callback?.({ error: "Could not create conversation" });
  }
});
router.post("/profile", async (req, res) => {
  try {
    const { userId, username, displayName } = req.body;

    if (!userId || !username) {
      return res.status(400).json({
        error: "User ID and username are required"
      });
    }

    return res.status(401).json({
      error: "Authenticated session required. Profile creation must use the verified user ID."
    });

  } catch (error) {
    res.status(500).json({
      error: "Profile creation failed"
    });
  }
});
socket.on("set_online", async (callback) => {
  try {
    const { error } = await supabase
      .from("profiles")
      .update({
        is_online: true
      })
      .eq("id", socket.user.id);

    if (error) throw error;

    callback?.({ success: true });

  } catch (error) {
    callback?.({ error: "Could not update status" });
  }
});
socket.on("disconnect", async () => {
socket.supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY,
  {
    global: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  }
);
  console.log("User disconnected:", socket.user.id);
});
socket.on("mark_message_read", async (messageId, callback) => {
  try {
    if (!Number.isSafeInteger(messageId) || messageId <= 0) {
      return callback?.({ error: "Invalid message ID" });
    }

    // پیدا کردن پیام و بررسی عضویت کاربر
    const { data: message, error: messageError } =
      await socket.supabase
        .from("messages")
        .select("id, room_id, sender_id")
        .eq("id", messageId)
        .maybeSingle();

    if (messageError || !message) {
      return callback?.({ error: "Message not found" });
    }

    if (message.sender_id === socket.user.id) {
      return callback?.({ error: "Cannot mark your own message as read" });
    }

    const { data: membership, error: memberError } =
      await socket.supabase
        .from("conversation_members")
        .select("user_id")
        .eq("conversation_id", message.room_id)
        .eq("user_id", socket.user.id)
        .maybeSingle();

    if (memberError || !membership) {
      return callback?.({ error: "Access denied" });
    }

    const now = new Date().toISOString();

    const { error } = await socket.supabase
      .from("message_receipts")
      .upsert({
        message_id: messageId,
        user_id: socket.user.id,
        delivered_at: now,
        read_at: now
      }, {
        onConflict: "message_id,user_id"
      });

    if (error) throw error;

    callback?.({ success: true });

  } catch (error) {
    console.error("Read receipt error:", error.message);
    callback?.({ error: "Could not update read status" });
  }
});
