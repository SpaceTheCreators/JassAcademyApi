"use strict";

import { UserRoles } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const UserRolesController = buildCrudController(UserRoles, "rol de usuario");