const db = require("../src/utils/db");

async function clearDatabase() {
  await db.query("DELETE FROM users");
}

module.exports = { clearDatabase };
