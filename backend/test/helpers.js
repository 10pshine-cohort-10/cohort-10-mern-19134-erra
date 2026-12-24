const request = require("supertest");
const app = require("../src/app");
const db = require("../src/utils/db");

async function clearDatabase() {
  await db.query("DELETE FROM notes");
  await db.query("DELETE FROM users");
}

async function createUserAndLogin(name, email) {
  const password = "password123";

  await request(app)
    .post("/api/auth/signup")
    .send({ name: name, email: email, password: password });

  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: email, password: password });

  return { token: res.body.token, user: res.body.user };
}

module.exports = { clearDatabase, createUserAndLogin };
