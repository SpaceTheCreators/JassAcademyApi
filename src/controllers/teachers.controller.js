"use strict";

import { Teachers } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const TeachersController = buildCrudController(Teachers, "docente");