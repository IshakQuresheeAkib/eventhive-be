import app from "./app";
import config from "./config";

const main = () => { 
  app.listen(config.port, () => { 
    console.log('hello world')
  })
}

main()