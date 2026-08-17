import Fastify, { type FastifyInstance } from "fastify"
import cors from "@fastify/cors"
import helmet from "@fastify/helmet"

import { env } from "./env.js"
import { loggerOptions } from "../logger/logger.js"
import { registerJwtPlugin } from "../auth/jwt.plugin.js"
import { registerRequestLogger } from "../middlewares/request-logger.middleware.js"
import { globalErrorHandler } from "../exceptions/global-error-handler.js"
import { notFoundHandler } from "../exceptions/not-found-handler.js"

export async function buildFastify(): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger: loggerOptions,
    trustProxy: true,
    disableRequestLogging: true, // we log ourselves via registerRequestLogger
  })

  await fastify.register(helmet, { global: true })

  const defaultDevOrigins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:3002",
  ]
  const envOrigins = env.CORS_ORIGIN === "*" ? [] : env.CORS_ORIGIN.split(",").map((o) => o.trim())
  const allowedOrigins = Array.from(new Set([...defaultDevOrigins, ...envOrigins]))

  await fastify.register(cors, {
    origin: env.CORS_ORIGIN === "*" ? true : allowedOrigins,
    credentials: true,
  })
  await registerJwtPlugin(fastify)

  registerRequestLogger(fastify)

  fastify.setErrorHandler(globalErrorHandler)
  fastify.setNotFoundHandler(notFoundHandler)

  return fastify
}
