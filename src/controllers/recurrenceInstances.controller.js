"use strict";

import { RecurrenceInstances } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const RecurrenceInstancesController = buildCrudController(RecurrenceInstances, "instancia de recurrencia");