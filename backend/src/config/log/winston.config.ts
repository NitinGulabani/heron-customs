import fs from "node:fs";
import path from "node:path";
import winston from "winston";
import Transport from "winston-transport";

const isProduction = process.env.NODE_ENV === "production";

const transports: Transport[] = [
  new winston.transports.Console({
    stderrLevels: ["error", "warn"],
    consoleWarnLevels: ["warn"],
  }),
];

if (!isProduction) {
  const logDir = path.resolve("logs");

  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, "error.log"),
      level: "error",
    }),
  );

  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, "combined.log"),
    }),
  );
}

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(winston.format.timestamp(), winston.format.errors({ stack: true }), winston.format.json()),
  transports,
});

export default logger;
