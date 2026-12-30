import app from "./app";
import { PORT } from "./config/env";
import logger from "./config/log";

app.listen(PORT, () => logger.info(`Server started on port ${PORT}`));
