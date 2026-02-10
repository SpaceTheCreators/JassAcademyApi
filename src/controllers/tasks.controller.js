"use strict";

import { Tasks } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const TasksController = buildCrudController(Tasks, "tarea");