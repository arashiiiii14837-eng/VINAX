
socket.on("join_room", async (roomId, callback) => {
  try {
    if (
      typeof roomId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(roomId)
    ) {
      return callback?.({ error: "Invalid room ID" });
    }

    const { data, error } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .eq("conversation_id", roomId)
      .eq("user_id", socket.user.id)
      .maybeSingle();

    if (error || !data) {
      return callback?.({
        error: "You are not a member of this conversation"
      });
    }

    await socket.join(roomId);

    callback?.({
      success: true,
      message: "Joined conversation"
    });

  } catch (error) {
    callback?.({ error: "Unable to join conversation" });
  }
});
