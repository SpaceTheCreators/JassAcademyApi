"use strict";

import { Roles } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const RolesController = buildCrudController(Roles, "rol");