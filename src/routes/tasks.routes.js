"use strict";

import express from "express";
import { TasksController } from "../controllers/tasks.controller.js";

const router = express.Router();

router.get("/", TasksController.list);
router.get("/:id", TasksController.getById);
router.post("/", TasksController.create);
router.put("/:id", TasksController.update);
router.delete("/:id", TasksController.remove);

export default router;