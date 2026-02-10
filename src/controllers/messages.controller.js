"use strict";

import { Messages } from "../models/index.js";
import {
  canAccessConversation,
  createMessage,
  getMessagesByConversation,
  markMessageRead,
  roomForConversation,
  roomForUser
} from "../services/chat.service.js";
import { getIO } from "../realtime/io.js";

const getByConversation = async (req, res) => {
  try {
    const conversationId = req.params.conversationId;
    const userId = req.user.sub;
    const limit = Number(req.query.limit || 50);

    const access = await canAccessConversation(userId, conversationId);
    if (!access.ok) return res.status(403).send({ message: access.reason });

    const messages = await getMessagesByConversation(conversationId, Math.min(limit, 100));
    return res.status(200).send({ messages });
  } catch (error) {
    return res.status(500).send({ message: "Error getting messages", error: error.message });
  }
};

const send = async (req, res) => {
  try {
    const { conversation_id, body, meta } = req.body;
    const userId = req.user.sub;

    if (!conversation_id || !body) {
      return res.status(400).send({ message: "conversation_id and body are required" });
    }

    const access = await canAccessConversation(userId, conversation_id);
    if (!access.ok) return res.status(403).send({ message: access.reason });

    const message = await createMessage({
      conversationId: conversation_id,
      senderUserId: userId,
      body,
      meta: meta || {}
    });

    const io = getIO();
    if (io) io.to(roomForConversation(conversation_id)).emit("message:new", { message });

    return res.status(201).send({ message: "Message sent", data: message });
  } catch (error) {
    return res.status(500).send({ message: "Error sending message", error: error.message });
  }
};

const markRead = async (req, res) => {
  try {
    const messageId = req.params.id;
    const userId = req.user.sub;

    const message = await Messages.findByPk(messageId);
    if (!message) return res.status(404).send({ message: "Message not found" });

    const access = await canAccessConversation(userId, message.conversation_id);
    if (!access.ok) return res.status(403).send({ message: access.reason });

    const receipt = await markMessageRead({ messageId, userId });

    const io = getIO();
    if (io) {
      io.to(roomForConversation(message.conversation_id)).emit("message:read", {
        message_id: messageId,
        user_id: userId,
        read_at: receipt.read_at
      });
      io.to(roomForUser(userId)).emit("message:read", { message_id: messageId, read_at: receipt.read_at });
    }

    return res.status(200).send({ receipt });
  } catch (error) {
    return res.status(500).send({ message: "Error marking read", error: error.message });
  }
};

export const MessagesController = {
  getByConversation,
  send,
  markRead
};
