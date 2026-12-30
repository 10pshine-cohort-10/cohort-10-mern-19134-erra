require("dotenv").config({ quiet: true });
const app = require("./app");
const { logger } = require("./utils/logger");

const port = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  logger.error("JWT_SECRET is missing in .env");
  process.exit(1);
}

app.listen(port, (error) => {
  if (error) {
    logger.error({ err: error }, "Server could not start");
    process.exit(1);
  }
  logger.info("Server running on port " + port);
});
