"use strict";

import { AuthSessions } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const AuthSessionsController = buildCrudController(AuthSessions, "sesion");