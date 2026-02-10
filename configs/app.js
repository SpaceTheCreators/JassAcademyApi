"use strict";

import "dotenv/config";
import http from "node:http";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";

import apiRouter from "../src/routes/index.js";
import { initSocket } from "../src/realtime/socket.js";

const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(helmet());
app.use(cors());
app.use(morgan(":method :url :status :response-time ms"));

app.use("/api", apiRouter);

const initServer = () => {
  const port = process.env.PORT || 3000;
  const server = http.createServer(app);
  initSocket(server);
  server.listen(port);
  console.log(`Server http running in port ${port}`);
  return server;
};

export { app, initServer };
