import express, { type Express } from "express";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { IncomingMessage, ServerResponse } from "http";

import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

/**
 * HTTP logger (pino-http)
 * Compatible CommonJS + Vercel build
 */
const httpLogger = pinoHttp({
  logger,
  serializers: {
    req(req: IncomingMessage & { id?: unknown }) {
      return {
        id: req.id,
        method: req.method,
        url: req.url?.split("?")[0],
      };
    },
    res(res: ServerResponse) {
      return {
        statusCode: res.statusCode,
      };
    },
  },
});

// Middlewares
app.use(httpLogger);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api", router);

export default app;