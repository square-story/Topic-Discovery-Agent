import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { logger } from './utils/logger';
import { errorHandler } from './middlewares/errorHandler';
import trendRoutes from './routes/trendRoutes';

const app: Application = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup request logging
app.use(pinoHttp({ logger }));

// Routes
app.use('/api/trends', trendRoutes);

// Error Handling (Must be the last middleware)
app.use(errorHandler);

export default app;
