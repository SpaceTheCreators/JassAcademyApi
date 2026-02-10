"use strict";

import { Sequelize } from "@sequelize/core";
import { PostgresDialect } from "@sequelize/postgres";
import "dotenv/config";

const serverHost = process.env.SERVER_HOST || process.env.PGHOST;
const serverPort = Number(process.env.SERVER_PORT || process.env.PGPORT || 5432);
const serverUser = process.env.SERVER_USER || process.env.PGUSER;
const serverPassword = process.env.SERVER_PASSWORD || process.env.PGPASSWORD;
const serverDb = process.env.SERVER_DATABASE || process.env.PGDATABASE;

const sequelize = new Sequelize({
  dialect: PostgresDialect,
  database: serverDb,
  user: serverUser,
  password: serverPassword,
  host: serverHost,
  port: serverPort,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
  // logging: false
});

export { sequelize };
