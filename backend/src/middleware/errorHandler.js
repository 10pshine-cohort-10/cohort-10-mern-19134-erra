const { logger } = require("../utils/logger");

function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  if (status < 400 || status > 599) {
    status = 500;
  }

  // Hide internal details from the user on server errors
  let message = "Something went wrong";
  if (status < 500) {
    message = err.message;
  }

  if (status >= 500) {
    logger.error({ err: err, method: req.method, url: req.originalUrl, status: status }, "request failed");
  } else {
    logger.warn({ method: req.method, url: req.originalUrl, status: status, reason: message }, "request rejected");
  }

  res.status(status).json({ message: message });
}

module.exports = errorHandler;
