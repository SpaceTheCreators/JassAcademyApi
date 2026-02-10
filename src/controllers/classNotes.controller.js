"use strict";

import { ClassNotes } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const ClassNotesController = buildCrudController(ClassNotes, "nota de clase");