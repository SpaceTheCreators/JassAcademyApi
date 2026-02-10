"use strict";

import { Sequelize } from "@sequelize/core";
import { PostgresDialect } from "@sequelize/postgres";
import "dotenv/config";

const serverHost = process.env.SERVER_HOST;
const serverPort = Number(process.env.SERVER_PORT || 5432);
const serverUser = process.env.SERVER_USER;
const serverPassword = process.env.SERVER_PASSWORD;
const serverDb = process.env.SERVER_DATABASE;

const sequelize = new Sequelize({
  dialect: PostgresDialect,
  database: serverDb,
  user: serverUser,
  password: serverPassword,
  host: serverHost,
  port: 5433,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
  // logging: false
});

export { sequelize };
