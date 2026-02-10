"use strict";

import { TaskComments } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const TaskCommentsController = buildCrudController(TaskComments, "comentario de tarea");