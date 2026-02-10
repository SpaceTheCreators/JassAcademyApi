"use strict";

import express from "express";
import { ClassesController } from "../controllers/classes.controller.js";

const router = express.Router();

router.get("/", ClassesController.list);
router.get("/:id", ClassesController.getById);
router.post("/", ClassesController.create);
router.put("/:id", ClassesController.update);
router.delete("/:id", ClassesController.remove);

export default router;