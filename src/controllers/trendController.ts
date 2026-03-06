import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { serpService } from '../services/serpService';

// Input validation schema using Zod
const getTrendsSchema = z.object({
    category: z.string().min(1, 'Category is required'),
});

class TrendController {
    /**
     * GET /api/trends?category=<keyword>
     * Fetches trending topics using the Service layer
     */
    async getTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            // Validate Query Params
            const parsedQuery = getTrendsSchema.safeParse(req.query);

            if (!parsedQuery.success) {
                res.status(400).json({
                    success: false,
                    message: parsedQuery.error.issues[0].message,
                    data: null,
                });
                return;
            }

            const { category } = parsedQuery.data;

            // Call service layer
            const trendingTopics = await serpService.getTrendingTopics(category);

            // Return standardized response shape
            res.status(200).json({
                success: true,
                message: 'Trends retrieved successfully',
                data: {
                    category,
                    trendingTopics,
                    source: 'google_trends',
                },
            });
        } catch (error) {
            // Pass to central error handler
            next(error);
        }
    }
}

// Export singleton instance as per rules
export const trendController = new TrendController();
