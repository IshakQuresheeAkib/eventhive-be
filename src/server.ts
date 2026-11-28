import app from "./app";
import { initDb } from "./config/db";
import config from "./config/env";

const main = () => { 
  app.listen(config.port, () => { 

    initDb();

    console.log(`Server running on the port ${config.port}`)
  })
}

main()