"use strict";

import express from "express";

import usersRouter from "./users.routes.js";
import authSessionsRouter from "./authSessions.routes.js";
import rolesRouter from "./roles.routes.js";
import userRolesRouter from "./userRoles.routes.js";
import teachersRouter from "./teachers.routes.js";
import studentsRouter from "./students.routes.js";
import instrumentsRouter from "./instruments.routes.js";
import roomsRouter from "./rooms.routes.js";
import studentTeacherAssignmentsRouter from "./studentTeacherAssignments.routes.js";
import studentProgressRouter from "./studentProgress.routes.js";
import progressOwnershipHistoryRouter from "./progressOwnershipHistory.routes.js";
import progressNotesRouter from "./progressNotes.routes.js";
import classesRouter from "./classes.routes.js";
import classChangesRouter from "./classChanges.routes.js";
import classNotesRouter from "./classNotes.routes.js";
import recurrenceRulesRouter from "./recurrenceRules.routes.js";
import recurrenceInstancesRouter from "./recurrenceInstances.routes.js";
import tasksRouter from "./tasks.routes.js";
import taskCommentsRouter from "./taskComments.routes.js";
import conversationsRouter from "./conversations.routes.js";
import messagesRouter from "./messages.routes.js";
import messageReceiptsRouter from "./messageReceipts.routes.js";

const router = express.Router();

router.get("/health", (_req, res) => res.status(200).send({ message: "ok" }));

router.use("/users", usersRouter);
router.use("/auth-sessions", authSessionsRouter);
router.use("/roles", rolesRouter);
router.use("/user-roles", userRolesRouter);
router.use("/teachers", teachersRouter);
router.use("/students", studentsRouter);
router.use("/instruments", instrumentsRouter);
router.use("/rooms", roomsRouter);
router.use("/student-teacher-assignments", studentTeacherAssignmentsRouter);
router.use("/student-progress", studentProgressRouter);
router.use("/progress-ownership-history", progressOwnershipHistoryRouter);
router.use("/progress-notes", progressNotesRouter);
router.use("/classes", classesRouter);
router.use("/class-changes", classChangesRouter);
router.use("/class-notes", classNotesRouter);
router.use("/recurrence-rules", recurrenceRulesRouter);
router.use("/recurrence-instances", recurrenceInstancesRouter);
router.use("/tasks", tasksRouter);
router.use("/task-comments", taskCommentsRouter);
router.use("/conversations", conversationsRouter);
router.use("/messages", messagesRouter);
router.use("/message-receipts", messageReceiptsRouter);

export default router;