"use strict";

import {
  Conversations,
  Messages,
  MessageReceipts,
  Teachers,
  Students,
  Classes
} from "../models/index.js";
import { Op } from "@sequelize/core";

const roomForConversation = (conversationId) => `conversation:${conversationId}`;
const roomForUser = (userId) => `user:${userId}`;

const getProfilesByUserId = async (userId) => {
  const [teacher, student] = await Promise.all([
    Teachers.findOne({ where: { user_id: userId }, attributes: ["id", "user_id"] }),
    Students.findOne({ where: { user_id: userId }, attributes: ["id", "user_id"] })
  ]);

  return {
    teacherId: teacher?.id || null,
    studentId: student?.id || null
  };
};

const getConversationParticipantUserIds = async (conversation) => {
  const userIds = new Set();

  if (conversation.teacher_id) {
    const teacher = await Teachers.findByPk(conversation.teacher_id, { attributes: ["user_id"] });
    if (teacher?.user_id) userIds.add(teacher.user_id);
  }

  if (conversation.student_id) {
    const student = await Students.findByPk(conversation.student_id, { attributes: ["user_id"] });
    if (student?.user_id) userIds.add(student.user_id);
  }

  if (conversation.class_id) {
    const klass = await Classes.findByPk(conversation.class_id, { attributes: ["teacher_id", "student_id"] });
    if (klass?.teacher_id) {
      const teacher = await Teachers.findByPk(klass.teacher_id, { attributes: ["user_id"] });
      if (teacher?.user_id) userIds.add(teacher.user_id);
    }
    if (klass?.student_id) {
      const student = await Students.findByPk(klass.student_id, { attributes: ["user_id"] });
      if (student?.user_id) userIds.add(student.user_id);
    }
  }

  return [...userIds];
};

const canAccessConversation = async (userId, conversationId) => {
  const conversation = await Conversations.findByPk(conversationId);
  if (!conversation) return { ok: false, reason: "Conversation not found" };

  const participantUserIds = await getConversationParticipantUserIds(conversation);
  const ok = participantUserIds.includes(userId);

  return {
    ok,
    reason: ok ? "ok" : "Forbidden",
    conversation,
    participantUserIds
  };
};

const getAccessibleConversationIds = async (userId) => {
  const { teacherId, studentId } = await getProfilesByUserId(userId);

  const classWhere = [];
  if (teacherId) classWhere.push({ teacher_id: teacherId });
  if (studentId) classWhere.push({ student_id: studentId });

  const classes = classWhere.length
    ? await Classes.findAll({
        where: classWhere.length === 1 ? classWhere[0] : { [Op.or]: classWhere },
        attributes: ["id"]
      })
    : [];

  const classIds = classes.map((x) => x.id);

  const filters = [];
  if (teacherId) filters.push({ teacher_id: teacherId });
  if (studentId) filters.push({ student_id: studentId });
  if (classIds.length) filters.push({ class_id: { [Op.in]: classIds } });

  if (!filters.length) return [];

  const conversations = await Conversations.findAll({
    where: filters.length === 1 ? filters[0] : { [Op.or]: filters },
    attributes: ["id"]
  });

  return conversations.map((x) => x.id);
};

const getMessagesByConversation = async (conversationId, limit = 50) => {
  return Messages.findAll({
    where: { conversation_id: conversationId },
    include: [
      {
        association: Messages.associations.users,
        attributes: ["id", "first_name", "last_name", "avatar_url"]
      }
    ],
    order: [["sent_at", "DESC"]],
    limit
  });
};

const createMessage = async ({ conversationId, senderUserId, body, meta = {} }) => {
  const message = await Messages.create({
    conversation_id: conversationId,
    sender_user_id: senderUserId,
    body,
    meta,
    sent_at: new Date()
  });

  return message;
};

const markMessageRead = async ({ messageId, userId }) => {
  const [receipt] = await MessageReceipts.findOrCreate({
    where: { message_id: messageId, user_id: userId },
    defaults: { message_id: messageId, user_id: userId, read_at: new Date() }
  });

  if (receipt.read_at == null) {
    await receipt.update({ read_at: new Date() });
  }

  return receipt;
};

export {
  roomForConversation,
  roomForUser,
  getProfilesByUserId,
  getConversationParticipantUserIds,
  canAccessConversation,
  getAccessibleConversationIds,
  getMessagesByConversation,
  createMessage,
  markMessageRead
};
