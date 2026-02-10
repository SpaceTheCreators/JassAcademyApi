"use strict";

import { StudentProgress } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const StudentProgressController = buildCrudController(StudentProgress, "progreso de estudiante");