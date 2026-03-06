export interface TrendItem {
    title: string;
    type: 'rising' | 'top';
    score: number;
}

export interface SerpApiRelatedQuery {
    query: string;
    value: number | string;
    extracted_value?: number;
}

export interface SerpApiResponse {
    related_queries?: {
        rising?: SerpApiRelatedQuery[];
        top?: SerpApiRelatedQuery[];
    };
    related_topics?: {
        rising?: { topic: { title: string }; extracted_value?: number; value: number | string }[];
        top?: { topic: { title: string }; extracted_value?: number; value: number | string }[];
    };
}

export class TrendParser {
    /**
     * Parses SerpApi response to extract best actionable trends
     */
    static extractTrends(data: SerpApiResponse): TrendItem[] {
        const trendsMap = new Map<string, TrendItem>();

        // Process rising queries
        if (data.related_queries?.rising) {
            data.related_queries.rising.forEach((item) => {
                this.addOrUpdateTrend(trendsMap, {
                    title: item.query,
                    type: 'rising',
                    score: typeof item.extracted_value === 'number' ? item.extracted_value : Number(item.value) || 0,
                });
            });
        }

        // Process top queries
        if (data.related_queries?.top) {
            data.related_queries.top.forEach((item) => {
                this.addOrUpdateTrend(trendsMap, {
                    title: item.query,
                    type: 'top',
                    score: typeof item.extracted_value === 'number' ? item.extracted_value : Number(item.value) || 0,
                });
            });
        }

        // Optionally include related topics (they can also be rising/top)
        if (data.related_topics?.rising) {
            data.related_topics.rising.forEach((item) => {
                this.addOrUpdateTrend(trendsMap, {
                    title: item.topic.title,
                    type: 'rising',
                    score: typeof item.extracted_value === 'number' ? item.extracted_value : Number(item.value) || 0,
                });
            });
        }

        if (data.related_topics?.top) {
            data.related_topics.top.forEach((item) => {
                this.addOrUpdateTrend(trendsMap, {
                    title: item.topic.title,
                    type: 'top',
                    score: typeof item.extracted_value === 'number' ? item.extracted_value : Number(item.value) || 0,
                });
            });
        }

        // Convert map to array and sort by score descending
        const sortedTrends = Array.from(trendsMap.values()).sort((a, b) => b.score - a.score);

        // Return top 10 trends
        return sortedTrends.slice(0, 10);
    }

    /**
     * Adds trend to map or updates it if it exists (preferring 'rising' type and max score)
     */
    private static addOrUpdateTrend(map: Map<string, TrendItem>, newTrend: TrendItem) {
        const key = newTrend.title.toLowerCase().trim();
        if (!key) return;

        if (map.has(key)) {
            const existing = map.get(key)!;
            // We want to keep the highest score and prefer 'rising' if present
            const type = existing.type === 'rising' || newTrend.type === 'rising' ? 'rising' : 'top';
            const score = Math.max(existing.score, newTrend.score);

            map.set(key, { ...existing, type, score });
        } else {
            map.set(key, newTrend);
        }
    }
}
