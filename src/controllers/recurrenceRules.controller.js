"use strict";

import { RecurrenceRules } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const RecurrenceRulesController = buildCrudController(RecurrenceRules, "regla de recurrencia");