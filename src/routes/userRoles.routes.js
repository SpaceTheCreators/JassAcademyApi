"use strict";

import express from "express";
import { UserRolesController } from "../controllers/userRoles.controller.js";

const router = express.Router();

router.get("/", UserRolesController.list);
router.get("/:id", UserRolesController.getById);
router.post("/", UserRolesController.create);
router.put("/:id", UserRolesController.update);
router.delete("/:id", UserRolesController.remove);

export default router;