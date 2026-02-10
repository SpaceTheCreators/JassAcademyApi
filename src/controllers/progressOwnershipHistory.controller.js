"use strict";

import { ProgressOwnershipHistory } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const ProgressOwnershipHistoryController = buildCrudController(ProgressOwnershipHistory, "historial de propietario de progreso");