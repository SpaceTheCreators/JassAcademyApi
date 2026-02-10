import { initServer } from "./configs/app.js";
import { dbConnectPostgres } from "./configs/relationdb.js";
import "dotenv/config";

initServer();
dbConnectPostgres();