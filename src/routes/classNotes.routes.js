"use strict";

import express from "express";
import { ClassNotesController } from "../controllers/classNotes.controller.js";

const router = express.Router();

router.get("/", ClassNotesController.list);
router.get("/:id", ClassNotesController.getById);
router.post("/", ClassNotesController.create);
router.put("/:id", ClassNotesController.update);
router.delete("/:id", ClassNotesController.remove);

export default router;