"use strict";

import { Rooms } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const RoomsController = buildCrudController(Rooms, "salon");