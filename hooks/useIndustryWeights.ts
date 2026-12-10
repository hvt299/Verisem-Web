import { useQuery } from '@tanstack/react-query';
import { systemService } from '@/features/system/system.service';

/** Industry weight profiles used by the scoring engine: industry code -> [skills, nlp, experience, education, alpha]. */
export const useIndustryWeights = () => {
    return useQuery({
        queryKey: ['industry-weights'],
        queryFn: async () => (await systemService.getIndustryWeights())?.data as Record<string, number[]> | undefined,
        staleTime: 10 * 60 * 1000,
    });
};
