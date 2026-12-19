require("dotenv").config({ quiet: true });
const app = require("./app");
const { logger } = require("./utils/logger");

const port = process.env.PORT || 5000;

app.listen(port, () => {
  logger.info("Server running on port " + port);
});
