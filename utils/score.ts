import { tr } from '@/lib/i18n-label';

/**
 * Trả về class màu cho điểm thành phần
 */
export const getSubScoreClass = (score: number): string => {
    if (score >= 80)
        return 'bg-success-50 text-success-700 border border-success-100 dark:bg-success-500/15 dark:text-success-300';

    if (score >= 50)
        return 'bg-warning-50 text-warning-700 border border-warning-100 dark:bg-warning-500/15 dark:text-warning-300';

    return 'bg-error-50 text-error-700 border border-error-100 dark:bg-error-500/15 dark:text-error-300';
};

/**
 * Trả về theme cho điểm AI tổng
 */
export const getScoreTheme = (score: number) => {
    if (score >= 80) {
        return {
            ring: 'text-success-500 dark:text-success-400',
            bg: 'text-success-100',
            border: 'border-success-500',
            badge: 'bg-success-100 text-success-700 dark:bg-success-500/15 dark:text-success-300',
            label: tr('common.score.fit'),
        };
    }

    if (score >= 50) {
        return {
            ring: 'text-warning-500 dark:text-warning-400',
            bg: 'text-warning-100',
            border: 'border-warning-500',
            badge: 'bg-warning-100 text-warning-700 dark:bg-warning-500/15 dark:text-warning-300',
            label: tr('common.score.fair'),
        };
    }

    return {
        ring: 'text-error-500 dark:text-error-400',
        bg: 'text-error-100',
        border: 'border-error-500',
        badge: 'bg-error-100 text-error-700 dark:bg-error-500/15 dark:text-error-300',
        label: tr('common.score.not_met'),
    };
};

/**
 * Kết quả forensics được BE lưu trên CV (cv_snapshot.candidate_info.fraud_analysis),
 * không nằm trong ai_score.score_breakdown (COR-13). Giữ fallback cho dữ liệu cũ.
 */
export const getFraudAnalysis = (cvInfo: any, breakdown?: any): any =>
    cvInfo?.fraud_analysis ?? breakdown?.fraud_analysis ?? null;

/**
 * Có cần hiển thị cảnh báo rủi ro không: bị trừ điểm hoặc forensics phát hiện bất thường
 */
export const hasRiskWarning = (cvInfo: any, breakdown: any): boolean => {
    const fraud = getFraudAnalysis(cvInfo, breakdown);
    return (breakdown?.penalty_score ?? 0) > 0 || !!fraud?.detected || (fraud?.reasons?.length ?? 0) > 0;
};

/**
 * Danh sách lý do bị trừ điểm AI
 */
export const getPenaltyReasons = (cvInfo: any, breakdown: any, aiScore?: any): string => {
    const reasons: string[] = [];

    const fraud = getFraudAnalysis(cvInfo, breakdown);
    const fraudReasons = fraud?.reasons ?? [];

    const fraudMap: Record<string, string> = {
        'Keyword stuffing': tr('common.score.fraud.keyword_stuffing'),
        'White text': tr('common.score.fraud.white_text'),
        'Hidden flag': tr('common.score.fraud.hidden_flag'),
        'Outside page': tr('common.score.fraud.outside_page'),
        'Low-contrast text': tr('common.score.fraud.low_contrast'),
        'Prompt injection': tr('common.score.fraud.prompt_injection'),
        'Zero-width characters': tr('common.score.fraud.zero_width'),
    };

    if (fraudReasons.length) {
        reasons.push(
            ...fraudReasons.map((reason: string) => {
                if (
                    reason.includes('Tiny font') ||
                    reason.includes('Very small font')
                ) {
                    return tr('common.score.fraud.tiny_font');
                }

                return fraudMap[reason] ?? reason;
            })
        );
    } else if (fraud?.detected) {
        reasons.push(tr('common.score.fraud.detected'));
    }

    const years = cvInfo?.years_of_experience ?? 0;
    const hops = Math.max(cvInfo?.job_hops ?? 1, 1);
    const gaps = cvInfo?.gap_months ?? 0;

    if (years > 0 && years / hops < 0.8) {
        reasons.push(tr('common.score.job_hopping'));
    }

    if (gaps > 12) {
        reasons.push(tr('common.score.career_gap', { months: gaps }));
    }

    const missing = aiScore?.skill_details?.filter((s: any) => !s.matched && s.is_knockout)?.map((s: any) => s.skill) || [];
    if (missing.length) {
        reasons.push(tr('common.score.missing_required', { skills: `${missing.slice(0, 2).join(', ')}${missing.length > 2 ? ',...' : ''}` }));
    }

    return reasons.length
        ? reasons.join(' + ')
        : tr('common.score.below_criteria');
};

/** The warnings HR would see on this CV whatever the job, or null. */
export const getCvWarning = (cvInfo: any): string | null => {
    const text = getPenaltyReasons(cvInfo, {});
    return text === tr('common.score.below_criteria') ? null : text;
};
