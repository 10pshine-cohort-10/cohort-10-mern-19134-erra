const db = require("../utils/db");

async function findUserByEmail(email) {
  const [rows] = await db.execute(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [email]
  );
  if (rows.length === 0) {
    return null;
  }
  return rows[0];
}

async function findUserById(id) {
  const [rows] = await db.execute(
    "SELECT id, name, email, created_at FROM users WHERE id = ?",
    [id]
  );
  if (rows.length === 0) {
    return null;
  }
  return rows[0];
}

async function createUser(name, email, passwordHash) {
  const [result] = await db.execute(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    [name, email, passwordHash]
  );
  return result.insertId;
}

module.exports = { findUserByEmail, findUserById, createUser };
