"use strict";

import express from "express";
import { TaskCommentsController } from "../controllers/taskComments.controller.js";

const router = express.Router();

router.get("/", TaskCommentsController.list);
router.get("/:id", TaskCommentsController.getById);
router.post("/", TaskCommentsController.create);
router.put("/:id", TaskCommentsController.update);
router.delete("/:id", TaskCommentsController.remove);

export default router;