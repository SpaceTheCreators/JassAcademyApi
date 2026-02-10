"use strict";

import express from "express";
import { ConversationsController } from "../controllers/conversations.controller.js";
import { authServices } from "../services/authenticated.js";

const router = express.Router();

router.get("/me", authServices.ensureAuth, ConversationsController.myConversations);
router.get("/:id", authServices.ensureAuth, ConversationsController.getConversationById);
router.post("/teacher-student", authServices.ensureAuth, ConversationsController.createTeacherStudentConversation);
router.post("/class", authServices.ensureAuth, ConversationsController.createClassConversation);
router.delete("/:id", authServices.ensureAuth, ConversationsController.removeConversation);

export default router;
