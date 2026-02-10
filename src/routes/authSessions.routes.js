"use strict";

import express from "express";
import { AuthSessionsController } from "../controllers/authSessions.controller.js";

const router = express.Router();

router.get("/", AuthSessionsController.list);
router.get("/:id", AuthSessionsController.getById);
router.post("/", AuthSessionsController.create);
router.put("/:id", AuthSessionsController.update);
router.delete("/:id", AuthSessionsController.remove);

export default router;