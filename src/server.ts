import app from './app';
import { env } from './config/env';
import { logger } from './utils/logger';

const startServer = () => {
    try {
        app.listen(env.PORT, () => {
            logger.info(`🚀 Server running on http://localhost:${env.PORT} in ${env.NODE_ENV} mode`);
        });
    } catch (error) {
        logger.error(error, '❌ Failed to start server');
        process.exit(1);
    }
};

startServer();
