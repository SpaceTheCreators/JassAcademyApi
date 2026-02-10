"use strict";

import express from "express";
import { ProgressNotesController } from "../controllers/progressNotes.controller.js";

const router = express.Router();

router.get("/", ProgressNotesController.list);
router.get("/:id", ProgressNotesController.getById);
router.post("/", ProgressNotesController.create);
router.put("/:id", ProgressNotesController.update);
router.delete("/:id", ProgressNotesController.remove);

export default router;