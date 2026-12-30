const pino = require("pino");

const redact = {
  paths: [
    "password",
    "token",
    "*.password",
    "*.token",
    "req.headers.authorization",
    "req.headers.cookie"
  ],
  censor: "[hidden]"
};

let level = process.env.LOG_LEVEL || "info";
if (process.env.NODE_ENV === "test") {
  level = "silent";
}

const options = {
  level: level,
  redact: redact
};

if (process.env.NODE_ENV === "development") {
  options.transport = { target: "pino-pretty" };
}

const logger = pino(options);

module.exports = { logger, redact };
