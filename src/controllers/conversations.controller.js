"use strict";

import { Op } from "@sequelize/core";
import {
  Conversations,
  Teachers,
  Students,
  Classes,
  Messages
} from "../models/index.js";
import {
  canAccessConversation,
  getProfilesByUserId,
  roomForConversation
} from "../services/chat.service.js";
import { getIO } from "../realtime/io.js";

const resolveTeacherId = async ({ teacherId, teacherUserId }) => {
  if (teacherId) return teacherId;
  if (!teacherUserId) return null;

  const teacher = await Teachers.findOne({ where: { user_id: teacherUserId }, attributes: ["id"] });
  return teacher?.id || null;
};

const resolveStudentId = async ({ studentId, studentUserId }) => {
  if (studentId) return studentId;
  if (!studentUserId) return null;

  const student = await Students.findOne({ where: { user_id: studentUserId }, attributes: ["id"] });
  return student?.id || null;
};

const createTeacherStudentConversation = async (req, res) => {
  try {
    const teacher_id = await resolveTeacherId({
      teacherId: req.body.teacher_id,
      teacherUserId: req.body.teacher_user_id
    });

    const student_id = await resolveStudentId({
      studentId: req.body.student_id,
      studentUserId: req.body.student_user_id
    });

    if (!teacher_id || !student_id) {
      return res.status(400).send({ message: "teacher_id/student_id (or teacher_user_id/student_user_id) are required" });
    }

    const [conversation] = await Conversations.findOrCreate({
      where: {
        type: "teacher_student",
        teacher_id,
        student_id
      },
      defaults: {
        type: "teacher_student",
        teacher_id,
        student_id
      }
    });

    return res.status(201).send({ conversation });
  } catch (error) {
    return res.status(500).send({ message: "Error creating conversation", error: error.message });
  }
};

const createClassConversation = async (req, res) => {
  try {
    const { class_id } = req.body;
    if (!class_id) return res.status(400).send({ message: "class_id is required" });

    const klass = await Classes.findByPk(class_id, { attributes: ["id", "teacher_id", "student_id"] });
    if (!klass) return res.status(404).send({ message: "Class not found" });

    const [conversation] = await Conversations.findOrCreate({
      where: {
        type: "class",
        class_id
      },
      defaults: {
        type: "class",
        class_id,
        teacher_id: klass.teacher_id || null,
        student_id: klass.student_id || null
      }
    });

    return res.status(201).send({ conversation });
  } catch (error) {
    return res.status(500).send({ message: "Error creating class conversation", error: error.message });
  }
};

const myConversations = async (req, res) => {
  try {
    const userId = req.user.sub;
    const { teacherId, studentId } = await getProfilesByUserId(userId);

    const classFilters = [];
    if (teacherId) classFilters.push({ teacher_id: teacherId });
    if (studentId) classFilters.push({ student_id: studentId });

    const classes = classFilters.length
      ? await Classes.findAll({
          where: classFilters.length === 1 ? classFilters[0] : { [Op.or]: classFilters },
          attributes: ["id"]
        })
      : [];

    const classIds = classes.map((x) => x.id);

    const filters = [];
    if (teacherId) filters.push({ teacher_id: teacherId });
    if (studentId) filters.push({ student_id: studentId });
    if (classIds.length) filters.push({ class_id: { [Op.in]: classIds } });

    if (!filters.length) return res.status(200).send({ conversations: [] });

    const conversations = await Conversations.findAll({
      where: filters.length === 1 ? filters[0] : { [Op.or]: filters },
      order: [["created_at", "DESC"]]
    });

    return res.status(200).send({ conversations });
  } catch (error) {
    return res.status(500).send({ message: "Error getting conversations", error: error.message });
  }
};

const getConversationById = async (req, res) => {
  try {
    const conversationId = req.params.id;
    const userId = req.user.sub;

    const access = await canAccessConversation(userId, conversationId);
    if (!access.ok) return res.status(403).send({ message: access.reason });

    const conversation = access.conversation;
    const messages = await Messages.findAll({
      where: { conversation_id: conversationId },
      include: [
        {
          association: Messages.associations.users,
          attributes: ["id", "first_name", "last_name", "avatar_url"]
        }
      ],
      order: [["sent_at", "DESC"]],
      limit: 50
    });

    return res.status(200).send({ conversation, messages });
  } catch (error) {
    return res.status(500).send({ message: "Error getting conversation", error: error.message });
  }
};

const removeConversation = async (req, res) => {
  try {
    const conversationId = req.params.id;
    const userId = req.user.sub;

    const access = await canAccessConversation(userId, conversationId);
    if (!access.ok) return res.status(403).send({ message: access.reason });

    await access.conversation.destroy();
    const io = getIO();
    if (io) io.to(roomForConversation(conversationId)).emit("conversation:deleted", { conversation_id: conversationId });

    return res.status(200).send({ message: "Conversation deleted" });
  } catch (error) {
    return res.status(500).send({ message: "Error deleting conversation", error: error.message });
  }
};

export const ConversationsController = {
  createTeacherStudentConversation,
  createClassConversation,
  myConversations,
  getConversationById,
  removeConversation
};
