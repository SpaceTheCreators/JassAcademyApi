"use strict";

import express from "express";
import { MessagesController } from "../controllers/messages.controller.js";
import { authServices } from "../services/authenticated.js";

const router = express.Router();

router.get("/conversation/:conversationId", authServices.ensureAuth, MessagesController.getByConversation);
router.post("/", authServices.ensureAuth, MessagesController.send);
router.post("/:id/read", authServices.ensureAuth, MessagesController.markRead);

export default router;
