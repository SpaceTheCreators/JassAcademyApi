"use strict";

import express from "express";
import { StudentTeacherAssignmentsController } from "../controllers/studentTeacherAssignments.controller.js";

const router = express.Router();

router.get("/", StudentTeacherAssignmentsController.list);
router.get("/:id", StudentTeacherAssignmentsController.getById);
router.post("/", StudentTeacherAssignmentsController.create);
router.put("/:id", StudentTeacherAssignmentsController.update);
router.delete("/:id", StudentTeacherAssignmentsController.remove);

export default router;