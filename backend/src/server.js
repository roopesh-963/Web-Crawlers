const app = require("./app");
const { PORT } = require("./config");
const { connectMongo } = require("./mongo");

async function bootstrap() {
  await connectMongo();
  app.listen(PORT, () => {
    console.log(`CampusShare backend running on http://localhost:${PORT}`);
  });
}

bootstrap();
