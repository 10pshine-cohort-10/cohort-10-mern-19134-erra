const authService = require("../services/authService");
const { getText, validateSignup } = require("../utils/validators");
const createError = require("../utils/createError");
const { logger } = require("../utils/logger");

async function signup(req, res) {
  const body = req.body || {};
  const name = getText(body.name);
  const email = getText(body.email).toLowerCase();
  const password = body.password;

  const errorMessage = validateSignup(name, email, password);
  if (errorMessage) {
    throw createError(400, errorMessage);
  }

  const user = await authService.signup(name, email, password);
  logger.info({ userId: user.id }, "user signed up");

  res.status(201).json({ user: user });
}

module.exports = { signup };
