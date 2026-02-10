"use strict";

import express from "express";
import { UsersController } from "../controllers/users.controller.js";

const router = express.Router();

router.get("/", UsersController.list);
router.get("/:id", UsersController.getById);
router.post("/register", UsersController.register);
router.post("/login", UsersController.login);
router.put("/:id", UsersController.update);
router.delete("/:id", UsersController.remove);

export default router;