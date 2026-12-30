const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const getDbConfig = require("../src/utils/dbConfig");

async function setupDatabase() {
  const dbName = process.env.DB_NAME;

  const config = getDbConfig();
  config.multipleStatements = true;

  const connection = await mysql.createConnection(config);

  try {
    await connection.query("CREATE DATABASE IF NOT EXISTS ??", [dbName]);
    await connection.query("USE ??", [dbName]);

    const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
    await connection.query(schema);
  } finally {
    await connection.end();
  }
}

// Run directly with: npm run db:setup
if (require.main === module) {
  require("dotenv").config({ quiet: true });
  const { logger } = require("../src/utils/logger");

  setupDatabase()
    .then(() => {
      logger.info("Database is ready");
    })
    .catch((error) => {
      logger.error({ err: error }, "Database setup failed");
      process.exit(1);
    });
}

module.exports = setupDatabase;
