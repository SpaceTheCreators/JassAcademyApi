"use strict";

import { sequelize } from "./sql.js";
import { Sequelize } from "@sequelize/core";
import { PostgresDialect } from "@sequelize/postgres";
import { readFile } from "node:fs/promises";
import { seedDefaults } from "../src/utils/seed.js";
import "../src/models/index.js";

const dbConfig = {
  host: process.env.SERVER_HOST || process.env.PGHOST,
  port: Number(process.env.SERVER_PORT || process.env.PGPORT || 5432),
  user: process.env.SERVER_USER || process.env.PGUSER,
  password: process.env.SERVER_PASSWORD || process.env.PGPASSWORD,
  database: process.env.SERVER_DATABASE || process.env.PGDATABASE
};

const quoteIdentifier = (value) => `"${String(value).replaceAll("\"", "\"\"")}"`;

const ensureDatabaseExists = async () => {
  const adminSequelize = new Sequelize({
    dialect: PostgresDialect,
    database: "postgres",
    user: dbConfig.user,
    password: dbConfig.password,
    host: dbConfig.host,
    port: dbConfig.port,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
    logging: false
  });

  try {
    await adminSequelize.authenticate();
    const [rows] = await adminSequelize.query(
      "SELECT 1 FROM pg_database WHERE datname = $name",
      {
        bind: { name: dbConfig.database }
      }
    );

    if (!rows.length) {
      await adminSequelize.query(`CREATE DATABASE ${quoteIdentifier(dbConfig.database)};`);
      console.log(`> Base de datos creada: ${dbConfig.database}`);
    }
  } finally {
    await adminSequelize.close();
  }
};

const runInitSqlFallback = async () => {
  const sqlPath = new URL("../database/init.sql", import.meta.url);
  let sql = await readFile(sqlPath, "utf8");
  sql = sql.replace(/CREATE TABLE\s+/g, "CREATE TABLE IF NOT EXISTS ");
  sql = sql.replace(/CREATE UNIQUE INDEX\s+/g, "CREATE UNIQUE INDEX IF NOT EXISTS ");
  await sequelize.query(sql);
};

const dbConnectPostgres = async () => {
  try {
    await ensureDatabaseExists();
    await sequelize.authenticate();
    await sequelize.query("CREATE EXTENSION IF NOT EXISTS pgcrypto;");
    try {
      await sequelize.sync({ alter: false });
    } catch (syncError) {
      if (String(syncError?.message || "").includes("ix.indnkeyatts")) {
        console.log("> sync incompatible con version de PostgreSQL, ejecutando init.sql");
        await runInitSqlFallback();
      } else {
        throw syncError;
      }
    }
    await seedDefaults();
    console.log(`> Conexion establecida con PostgreSQL (${dbConfig.database})`);
  } catch (error) {
    console.log(`> PostgreSQL error de conexion: ${error.name}: ${error.message}`);
  }
};

export { dbConnectPostgres };
