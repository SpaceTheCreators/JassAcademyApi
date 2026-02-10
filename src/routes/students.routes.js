"use strict";

import express from "express";
import { StudentsController } from "../controllers/students.controller.js";

const router = express.Router();

router.get("/", StudentsController.list);
router.get("/:id", StudentsController.getById);
router.post("/", StudentsController.create);
router.put("/:id", StudentsController.update);
router.delete("/:id", StudentsController.remove);

export default router;