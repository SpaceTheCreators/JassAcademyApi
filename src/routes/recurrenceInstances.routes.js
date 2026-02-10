"use strict";

import express from "express";
import { RecurrenceInstancesController } from "../controllers/recurrenceInstances.controller.js";

const router = express.Router();

router.get("/", RecurrenceInstancesController.list);
router.get("/:id", RecurrenceInstancesController.getById);
router.post("/", RecurrenceInstancesController.create);
router.put("/:id", RecurrenceInstancesController.update);
router.delete("/:id", RecurrenceInstancesController.remove);

export default router;