require("dotenv").config({ quiet: true });
const app = require("./app");
const { logger } = require("./utils/logger");

const port = process.env.PORT || 5000;

app.listen(port, (error) => {
  if (error) {
    logger.error({ err: error }, "Server could not start");
    process.exit(1);
  }
  logger.info("Server running on port " + port);
});
