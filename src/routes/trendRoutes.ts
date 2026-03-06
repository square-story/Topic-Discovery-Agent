import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { trendController } from '../controllers/trendController';

const router = Router();

// Rate limiting specifically for the trends endpoint: 20 req per minute
const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    message: {
        success: false,
        message: 'Too many requests, please try again later.',
        data: null,
    },
});

router.get('/', apiLimiter, trendController.getTrends.bind(trendController));

export default router;
