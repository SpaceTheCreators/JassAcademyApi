"use strict";

import express from "express";
import { RecurrenceRulesController } from "../controllers/recurrenceRules.controller.js";

const router = express.Router();

router.get("/", RecurrenceRulesController.list);
router.get("/:id", RecurrenceRulesController.getById);
router.post("/", RecurrenceRulesController.create);
router.put("/:id", RecurrenceRulesController.update);
router.delete("/:id", RecurrenceRulesController.remove);

export default router;