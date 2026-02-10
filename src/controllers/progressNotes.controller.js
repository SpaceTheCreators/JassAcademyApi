"use strict";

import { ProgressNotes } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const ProgressNotesController = buildCrudController(ProgressNotes, "nota de progreso");