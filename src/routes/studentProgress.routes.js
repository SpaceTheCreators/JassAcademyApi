"use strict";

import express from "express";
import { StudentProgressController } from "../controllers/studentProgress.controller.js";

const router = express.Router();

router.get("/", StudentProgressController.list);
router.get("/:id", StudentProgressController.getById);
router.post("/", StudentProgressController.create);
router.put("/:id", StudentProgressController.update);
router.delete("/:id", StudentProgressController.remove);

export default router;