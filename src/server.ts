import app from "./app";
import { initDb } from "./config/db";
import config from "./config/env";

const main = async () => {
  await initDb();
  app.listen(config.port, () => {
    console.log(`Server running on the port ${config.port}`);
  });
};

main()