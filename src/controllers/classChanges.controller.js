"use strict";

import { ClassChanges } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const ClassChangesController = buildCrudController(ClassChanges, "cambio de clase");