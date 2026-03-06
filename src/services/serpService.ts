import axios from 'axios';
import NodeCache from 'node-cache';
import { env } from '../config/env';
import { TrendParser, TrendItem, SerpApiResponse } from '../utils/trendParser';
import { logger } from '../utils/logger';

// Cache for 10 minutes (600 seconds)
const cache = new NodeCache({ stdTTL: 600 });

export class SerpService {
    /**
     * Fetches and parses trending topics for a given category using SerpApi
     */
    async getTrendingTopics(category: string): Promise<TrendItem[]> {
        const cacheKey = `trends_${category.toLowerCase().trim()}`;

        // Check cache
        const cachedData = cache.get<TrendItem[]>(cacheKey);
        if (cachedData) {
            logger.debug({ category }, 'Returning trends from cache');
            return cachedData;
        }

        // Call SerpApi
        logger.debug({ category }, 'Fetching trends from SerpApi');

        try {
            const response = await axios.get<SerpApiResponse>('https://serpapi.com/search.json', {
                params: {
                    engine: 'google_trends',
                    q: category,
                    data_type: 'RELATED_QUERIES',
                    api_key: env.SERPAPI_KEY,
                },
            });

            // Parse the results
            const trends = TrendParser.extractTrends(response.data);

            // Save to cache
            cache.set(cacheKey, trends);

            return trends;
        } catch (error: any) {
            logger.error({ error: error.message, category }, 'SerpApi Request Failed');

            // Customize error for better handling upstream
            if (error.response?.status === 429) {
                throw new Error('SerpApi rate limit exceeded');
            } else if (error.response?.status === 401 || error.response?.status === 403) {
                throw new Error('Invalid SerpApi Key');
            }

            throw new Error('Failed to fetch from SerpApi');
        }
    }
}

export const serpService = new SerpService();
