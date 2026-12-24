require("dotenv").config({ quiet: true });

process.env.NODE_ENV = "test";
process.env.DB_NAME = process.env.TEST_DB_NAME || "notes_test";
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-secret";
}

// Never let tests run on the real database
if (!process.env.DB_NAME.endsWith("_test")) {
  throw new Error("TEST_DB_NAME must end with _test");
}

const setupDatabase = require("../database/setup");
const db = require("../src/utils/db");

exports.mochaHooks = {
  async beforeAll() {
    await setupDatabase();
  },
  async afterAll() {
    await db.end();
  }
};
