"use strict";

import { Instruments } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const InstrumentsController = buildCrudController(Instruments, "instrumento");