"use strict";

import express from "express";
import { TeachersController } from "../controllers/teachers.controller.js";

const router = express.Router();

router.get("/", TeachersController.list);
router.get("/:id", TeachersController.getById);
router.post("/", TeachersController.create);
router.put("/:id", TeachersController.update);
router.delete("/:id", TeachersController.remove);

export default router;