const { logger } = require("../utils/logger");
const getPathOnly = require("../utils/urlPath");

function requestLogger(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    logger.info({
      method: req.method,
      url: getPathOnly(req.originalUrl),
      status: res.statusCode,
      timeMs: Date.now() - start
    }, "request");
  });

  next();
}

module.exports = requestLogger;
