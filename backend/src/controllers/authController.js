const authService = require("../services/authService");
const { getText, validateSignup, validateLogin } = require("../utils/validators");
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

async function login(req, res) {
  const body = req.body || {};
  const email = getText(body.email).toLowerCase();
  const password = body.password;

  const errorMessage = validateLogin(email, password);
  if (errorMessage) {
    throw createError(400, errorMessage);
  }

  const result = await authService.login(email, password);
  logger.info({ userId: result.user.id }, "user logged in");

  res.status(200).json(result);
}

// The token is removed on the frontend, here we only record it
function logout(req, res) {
  logger.info({ userId: req.user.id }, "user logged out");
  res.status(200).json({ message: "Logged out" });
}

async function getMe(req, res) {
  const user = await authService.getUser(req.user.id);
  res.status(200).json({ user: user });
}

module.exports = { signup, login, logout, getMe };
