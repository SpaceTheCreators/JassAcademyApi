"use strict";

import express from "express";
import { RoomsController } from "../controllers/rooms.controller.js";

const router = express.Router();

router.get("/", RoomsController.list);
router.get("/:id", RoomsController.getById);
router.post("/", RoomsController.create);
router.put("/:id", RoomsController.update);
router.delete("/:id", RoomsController.remove);

export default router;