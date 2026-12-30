const mysql = require("mysql2/promise");
const getDbConfig = require("./dbConfig");

const config = getDbConfig();
config.database = process.env.DB_NAME;
config.connectionLimit = 10;

const pool = mysql.createPool(config);

module.exports = pool;
