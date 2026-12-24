function getDbConfig() {
  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    // Only turn this on for a local database
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY === "true"
  };
}

module.exports = getDbConfig;
