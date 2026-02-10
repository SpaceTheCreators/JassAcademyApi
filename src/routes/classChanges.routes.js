"use strict";

import express from "express";
import { ClassChangesController } from "../controllers/classChanges.controller.js";

const router = express.Router();

router.get("/", ClassChangesController.list);
router.get("/:id", ClassChangesController.getById);
router.post("/", ClassChangesController.create);
router.put("/:id", ClassChangesController.update);
router.delete("/:id", ClassChangesController.remove);

export default router;