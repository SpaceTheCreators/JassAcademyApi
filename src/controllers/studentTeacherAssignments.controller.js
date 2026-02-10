"use strict";

import { StudentTeacherAssignments } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const StudentTeacherAssignmentsController = buildCrudController(StudentTeacherAssignments, "asignacion estudiante-docente");