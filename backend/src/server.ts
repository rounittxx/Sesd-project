import { buildApp } from "./app";
import { Database } from "./config/database";
import { env } from "./config/env";
import { logger } from "./utils/logger";

async function main() {
  try {
    await Database.getInstance().connect();
    const app = buildApp();
    app.listen(env.port, () => {
      logger.info(`server listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    logger.error("startup failed", err);
    process.exit(1);
  }
}

main();
