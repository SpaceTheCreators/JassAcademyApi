"use strict";

import express from "express";
import { RolesController } from "../controllers/roles.controller.js";

const router = express.Router();

router.get("/", RolesController.list);
router.get("/:id", RolesController.getById);
router.post("/", RolesController.create);
router.put("/:id", RolesController.update);
router.delete("/:id", RolesController.remove);

export default router;