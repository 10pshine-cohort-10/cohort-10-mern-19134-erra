const bcrypt = require("bcrypt");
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

module.exports = { signup };
