const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");
const createError = require("../utils/createError");

const SALT_ROUNDS = 10;

async function signup(name, email, password) {
  const existingUser = await userModel.findUserByEmail(email);
  if (existingUser) {
    throw createError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  let userId;
  try {
    userId = await userModel.createUser(name, email, passwordHash);
  } catch (error) {
    // Two sign ups with the same email at the same time
    if (error.code === "ER_DUP_ENTRY") {
      throw createError(409, "Email is already registered");
    }
    throw error;
  }

  return { id: userId, name: name, email: email };
}

async function login(email, password) {
  const user = await userModel.findUserByEmail(email);
  if (!user) {
    throw createError(401, "Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    throw createError(401, "Invalid email or password");
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });

  return {
    token: token,
    user: { id: user.id, name: user.name, email: user.email }
  };
}

async function getUser(userId) {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw createError(404, "User not found");
  }
  return user;
}

module.exports = { signup, login, getUser };
