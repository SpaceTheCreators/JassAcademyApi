"use strict";

import express from "express";
import { MessageReceiptsController } from "../controllers/messageReceipts.controller.js";

const router = express.Router();

router.get("/", MessageReceiptsController.list);
router.get("/:id", MessageReceiptsController.getById);
router.post("/", MessageReceiptsController.create);
router.put("/:id", MessageReceiptsController.update);
router.delete("/:id", MessageReceiptsController.remove);

export default router;