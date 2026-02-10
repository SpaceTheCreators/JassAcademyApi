"use strict";

import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import {
  canAccessConversation,
  createMessage,
  getAccessibleConversationIds,
  markMessageRead,
  roomForConversation,
  roomForUser
} from "../services/chat.service.js";
import { setIO } from "./io.js";

const normalizeToken = (socket) => {
  const authToken = socket.handshake.auth?.token;
  const headerToken = socket.handshake.headers?.authorization;
  if (authToken) return authToken;
  if (!headerToken) return null;

  const [bearer, token] = headerToken.split(" ");
  if (bearer?.toLowerCase() !== "bearer") return null;
  return token;
};

const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "*"
    }
  });

  io.use((socket, next) => {
    try {
      const token = normalizeToken(socket);
      if (!token) return next(new Error("Unauthorized"));

      const payload = jwt.verify(token, process.env.JWT_SECRET || "secret");
      socket.user = payload;
      return next();
    } catch (_error) {
      return next(new Error("Unauthorized"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.user?.sub;
    if (!userId) {
      socket.disconnect(true);
      return;
    }

    socket.join(roomForUser(userId));

    const conversationIds = await getAccessibleConversationIds(userId);
    for (const conversationId of conversationIds) {
      socket.join(roomForConversation(conversationId));
    }

    socket.on("conversation:join", async (payload, ack) => {
      try {
        const conversationId = payload?.conversation_id;
        if (!conversationId) {
          if (ack) ack({ ok: false, message: "conversation_id is required" });
          return;
        }

        const access = await canAccessConversation(userId, conversationId);
        if (!access.ok) {
          if (ack) ack({ ok: false, message: access.reason || "Forbidden" });
          return;
        }

        socket.join(roomForConversation(conversationId));
        if (ack) ack({ ok: true });
      } catch (error) {
        if (ack) ack({ ok: false, message: error.message });
      }
    });

    socket.on("message:send", async (payload, ack) => {
      try {
        const conversationId = payload?.conversation_id;
        const body = payload?.body;
        const meta = payload?.meta || {};

        if (!conversationId || !body) {
          if (ack) ack({ ok: false, message: "conversation_id and body are required" });
          return;
        }

        const access = await canAccessConversation(userId, conversationId);
        if (!access.ok) {
          if (ack) ack({ ok: false, message: access.reason || "Forbidden" });
          return;
        }

        const message = await createMessage({
          conversationId,
          senderUserId: userId,
          body,
          meta
        });

        io.to(roomForConversation(conversationId)).emit("message:new", { message });
        if (ack) ack({ ok: true, message });
      } catch (error) {
        if (ack) ack({ ok: false, message: error.message });
      }
    });

    socket.on("message:read", async (payload, ack) => {
      try {
        const messageId = payload?.message_id;
        if (!messageId) {
          if (ack) ack({ ok: false, message: "message_id is required" });
          return;
        }

        const receipt = await markMessageRead({ messageId, userId });
        io.to(roomForUser(userId)).emit("message:read", { receipt });
        if (ack) ack({ ok: true, receipt });
      } catch (error) {
        if (ack) ack({ ok: false, message: error.message });
      }
    });
  });

  setIO(io);
  return io;
};

export { initSocket };
