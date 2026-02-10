"use strict";

import express from "express";
import { ProgressOwnershipHistoryController } from "../controllers/progressOwnershipHistory.controller.js";

const router = express.Router();

router.get("/", ProgressOwnershipHistoryController.list);
router.get("/:id", ProgressOwnershipHistoryController.getById);
router.post("/", ProgressOwnershipHistoryController.create);
router.put("/:id", ProgressOwnershipHistoryController.update);
router.delete("/:id", ProgressOwnershipHistoryController.remove);

export default router;