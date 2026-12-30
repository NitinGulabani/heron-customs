import app from "./app";
import { PORT } from "./config/env";
import logger from "./config/log";
import { startLive } from "./services/live/gateway";

const server = app.listen(PORT, () => logger.info(`Server started on port ${PORT}`));
const live = startLive(server);

const stop = async () => {
  setTimeout(() => process.exit(0), 8000).unref(); // Docker waits 10 seconds
  server.close(() => process.exit(0));
  await live.stop();
};

process.on("SIGTERM", stop);
process.on("SIGINT", stop);
