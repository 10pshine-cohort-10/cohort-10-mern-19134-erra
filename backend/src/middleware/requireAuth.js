const jwt = require("jsonwebtoken");
const createError = require("../utils/createError");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    throw createError(401, "Please log in first");
  }

  const token = header.slice("Bearer ".length);

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    throw createError(401, "Session expired, please log in again");
  }

  if (!Number.isInteger(payload.userId)) {
    throw createError(401, "Session expired, please log in again");
  }

  req.user = { id: payload.userId };
  next();
}

module.exports = requireAuth;
