/**
 * Trả về class màu cho điểm thành phần
 */
export const getSubScoreClass = (score: number): string => {
    if (score >= 80)
        return 'bg-success-50 text-success-700 border border-success-100';

    if (score >= 50)
        return 'bg-warning-50 text-warning-700 border border-warning-100';

    return 'bg-error-50 text-error-700 border border-error-100';
};

/**
 * Trả về theme cho điểm AI tổng
 */
export const getScoreTheme = (score: number) => {
    if (score >= 80) {
        return {
            ring: 'text-success-500',
            bg: 'text-success-100',
            border: 'border-success-500',
            badge: 'bg-success-100 text-success-700',
            label: 'Phù hợp',
        };
    }

    if (score >= 50) {
        return {
            ring: 'text-warning-500',
            bg: 'text-warning-100',
            border: 'border-warning-500',
            badge: 'bg-warning-100 text-warning-700',
            label: 'Tạm ổn',
        };
    }

    return {
        ring: 'text-error-500',
        bg: 'text-error-100',
        border: 'border-error-500',
        badge: 'bg-error-100 text-error-700',
        label: 'Chưa đạt',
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
        'Keyword stuffing': 'Nhồi nhét từ khóa',
        'White text': 'Chèn chữ tàng hình (màu trắng)',
        'Hidden flag': 'Cố tình ẩn chữ (Hidden text)',
        'Outside page': 'Chèn chữ ngoài lề trang',
        'Low-contrast text': 'Chữ cùng màu nền (khó nhìn thấy)',
        'Prompt injection': 'Chèn lệnh điều khiển AI chấm điểm',
        'Zero-width characters': 'Chèn ký tự vô hình (zero-width)',
    };

    if (fraudReasons.length) {
        reasons.push(
            ...fraudReasons.map((reason: string) => {
                if (
                    reason.includes('Tiny font') ||
                    reason.includes('Very small font')
                ) {
                    return 'Dùng font chữ siêu nhỏ';
                }

                return fraudMap[reason] ?? reason;
            })
        );
    } else if (fraud?.detected) {
        reasons.push('Có dấu hiệu gian lận CV');
    }

    const years = cvInfo?.years_of_experience ?? 0;
    const hops = Math.max(cvInfo?.job_hops ?? 1, 1);
    const gaps = cvInfo?.gap_months ?? 0;

    if (years > 0 && years / hops < 0.8) {
        reasons.push('Nhảy việc quá nhiều');
    }

    if (gaps > 12) {
        reasons.push(`Khoảng trống sự nghiệp dài (${gaps} tháng)`);
    }

    const missing = aiScore?.skill_details?.filter((s: any) => !s.matched && s.is_knockout)?.map((s: any) => s.skill) || [];
    if (missing.length) {
        reasons.push(`Thiếu yêu cầu bắt buộc (${missing.slice(0, 2).join(', ')}${missing.length > 2 ? ',...' : ''})`);
    }

    return reasons.length
        ? reasons.join(' + ')
        : 'Chưa đạt tiêu chí hệ thống';
};