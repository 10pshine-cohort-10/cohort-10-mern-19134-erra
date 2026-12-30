const { logger } = require("../utils/logger");
const getPathOnly = require("../utils/urlPath");

function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  if (status < 400 || status > 599) {
    status = 500;
  }

  const url = getPathOnly(req.originalUrl);

  if (status >= 500) {
    logger.error({ err: err, method: req.method, url: url, status: status }, "request failed");
  } else {
    // Client errors can hold the raw request body, so only log safe fields
    logger.warn({ errorType: err.type || err.name, method: req.method, url: url, status: status }, "request rejected");
  }

  // Hide internal details from the user on server errors
  let message = "Something went wrong";
  if (status < 500) {
    message = err.message;
  }

  res.status(status).json({ message: message });
}

module.exports = errorHandler;
