"use strict";

import express from "express";
import { InstrumentsController } from "../controllers/instruments.controller.js";

const router = express.Router();

router.get("/", InstrumentsController.list);
router.get("/:id", InstrumentsController.getById);
router.post("/", InstrumentsController.create);
router.put("/:id", InstrumentsController.update);
router.delete("/:id", InstrumentsController.remove);

export default router;