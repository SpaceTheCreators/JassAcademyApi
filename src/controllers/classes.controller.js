"use strict";

import { Classes } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const ClassesController = buildCrudController(Classes, "clase");