"use strict";

import { MessageReceipts } from "../models/index.js";
import { buildCrudController } from "../utils/crudFactory.js";

export const MessageReceiptsController = buildCrudController(MessageReceipts, "confirmacion de mensaje");