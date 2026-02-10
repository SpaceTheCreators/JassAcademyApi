"use strict";

import { Students } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const StudentsController = buildCrudController(Students, "estudiante");