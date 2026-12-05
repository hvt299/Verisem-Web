'use client';

import { useState } from 'react';
import { Bot, FileText, Briefcase, AlertTriangle, CheckCircle2, XCircle, ChevronDown, Award, Sparkles, Target, Zap, GraduationCap, Activity, ArrowDown, Loader2 } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { applicationService } from '@/features/application/application.service';
import { useExploreJobs } from '@/features/application/useApplication';
import { getScoreTheme, getPenaltyReasons, hasRiskWarning } from '@/utils/score';
import { useSubscription } from '@/hooks/useSubscription';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { useCredits } from '@/hooks/useCredits';
import ProFeatureLock from '@/components/shared/ProFeatureLock';
import { ROUTES } from '@/constants/routes';
import { AiMentorReview } from '@/types';

const AI_MENTOR_COST = 1; // action_costs.APPLICANT_AI_CV_REVIEW

export default function SelfScorePage() {
    const { jobs, cvLibrary: cvs, isLoading: isLoadingData } = useExploreJobs();
    // Lấy thông tin gói cước để hiển thị chính xác hạn mức
    const { data: myPlanRes } = useSubscription();
    const { data: plansRes } = useSubscriptionPlans('applicant');
    const currentPlanCode = myPlanRes?.data?.current_plan_code || 'app_free';
    const currentPlan = plansRes?.data?.find((p: any) => p.plan_code === currentPlanCode);
    const maxScoresPerDay = currentPlan?.features?.max_self_scores_per_day || 3;

    // AI Mentor: mở theo cờ gói can_use_ai_cv_review, mỗi lần gọi mới trừ credit
    const { canUseAiCvReview, checkCredits, invalidateCredits } = useCredits();
    const unlockPlan = plansRes?.data?.find((p: any) => p.features?.can_use_ai_cv_review);
    const unlockPlanName = unlockPlan?.name ? unlockPlan.name.replace('App ', '') : 'Plus';

    const [selectedJob, setSelectedJob] = useState('');
    const [selectedCv, setSelectedCv] = useState('');
    const [isScoring, setIsScoring] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [fraudAnalysis, setFraudAnalysis] = useState<any>(null);
    // Cặp Job + CV của lần chấm gần nhất: AI Mentor phân tích đúng cặp này dù người dùng đổi lựa chọn sau đó
    const [scoredPair, setScoredPair] = useState<{ jobId: string; cvId: string } | null>(null);
    const [mentor, setMentor] = useState<AiMentorReview | null>(null);
    const [isMentorLoading, setIsMentorLoading] = useState(false);

    const handleMentor = async () => {
        if (!scoredPair || isMentorLoading) return;
        if (mentor === null && !checkCredits(AI_MENTOR_COST, 'AI Mentor')) return;
        setIsMentorLoading(true);
        try {
            const res = await applicationService.aiMentor(scoredPair.jobId, scoredPair.cvId);
            setMentor(res.data);
            if (res.credits_charged > 0) {
                invalidateCredits();
                toast.success(`AI Mentor đã phân tích xong (-${res.credits_charged} Credit).`);
            } else {
                toast.success('Đã mở lại gợi ý trước đó (không trừ Credit).');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'AI Mentor đang bận, vui lòng thử lại sau.');
        } finally {
            setIsMentorLoading(false);
        }
    };

    const handleScore = async () => {
        if (!selectedJob || !selectedCv) {
            toast.error('Vui lòng chọn cả Job và CV!');
            return;
        }

        setIsScoring(true);
        setResult(null);
        setFraudAnalysis(null);
        setMentor(null);
        setScoredPair({ jobId: selectedJob, cvId: selectedCv });
        try {
            const { ai_score: aiScore, fraud_analysis } = await applicationService.selfScore(selectedJob, selectedCv);
            setTimeout(() => {
                setResult(aiScore);
                setFraudAnalysis(fraud_analysis);
                setIsScoring(false);
                toast.success('Phân tích hoàn tất!');
            }, 1500);
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Lỗi khi chấm điểm. Vui lòng thử lại sau.');
            setIsScoring(false);
        }
    };

    if (isLoadingData) {
        return (
            <div className="flex justify-center py-20">
                <div className="animate-spin h-10 w-10 border-4 border-primary-200 border-t-primary-600 rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes scan-laser { 0% { top: -10%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 110%; opacity: 0; } }
                @keyframes slide-right { 0% { left: -50%; } 100% { left: 150%; } }
                .animate-scan-laser { animation: scan-laser 2s linear infinite; }
                .animate-slide-right { animation: slide-right 1.5s ease-in-out infinite; }
            `}} />

            {/* Header & Hạn mức (Quota) */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm mb-10">
                <div className="flex-1">
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Tự đánh giá năng lực</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Sử dụng trí tuệ nhân tạo để đối chiếu CV của bạn với JD. Phân tích điểm mạnh, yếu và khả năng trúng tuyển.</p>
                </div>
                <div className="shrink-0 bg-info-50 dark:bg-info-500/10 border border-info-100 dark:border-info-500/20 p-3 rounded-2xl flex items-center gap-4 transition-colors">
                    <div className="w-10 h-10 bg-info-100 dark:bg-info-500/20 text-info-600 dark:text-info-500 flex items-center justify-center rounded-xl">
                        <Activity className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-info-600 dark:text-info-500 uppercase tracking-wider mb-0.5">Hạn mức theo gói</p>
                        <p className="text-sm font-black text-info-700 dark:text-info-100">
                            {maxScoresPerDay} lượt / ngày <span className="text-[10px] font-bold text-info-600 dark:text-info-500 ml-1 uppercase">(Reset 00:00)</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* BỐ CỤC 2 CỘT */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">

                {/* CỘT TRÁI: FORM (Đã gỡ bỏ sticky để không bị trôi lơ lửng) */}
                <div className="lg:col-span-5 h-full bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col">
                    <div className="space-y-6 flex-1 flex flex-col">
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                <Briefcase className="w-4 h-4 text-primary-500" /> 1. Chọn vị trí muốn ứng tuyển
                            </label>
                            <div className="relative">
                                <select
                                    value={selectedJob} onChange={e => setSelectedJob(e.target.value)}
                                    className="w-full pl-4 pr-10 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm font-semibold text-slate-700 dark:text-slate-200 appearance-none cursor-pointer transition-all"
                                >
                                    <option value="" disabled>Vui lòng chọn vị trí</option>
                                    {jobs.map(j => (
                                        <option key={j.id} value={j.id}>{j.title} ({j.company_name})</option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-primary-500" /> 2. Chọn CV từ Thư viện
                            </label>
                            <div className="relative">
                                <select
                                    value={selectedCv} onChange={e => setSelectedCv(e.target.value)}
                                    className="w-full pl-4 pr-10 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm font-semibold text-slate-700 dark:text-slate-200 appearance-none cursor-pointer transition-all"
                                >
                                    <option value="" disabled>Vui lòng chọn CV</option>
                                    {cvs.map(c => (
                                        <option key={c.id} value={c.id}>{c.display_name || c.filename}</option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto space-y-5 pt-6 border-t border-slate-100 dark:border-slate-800">
                            <div className="p-4 bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 rounded-2xl">
                                <div className="flex items-start gap-3">
                                    <div className="w-9 h-9 shrink-0 rounded-xl bg-primary-100 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                                        <Target className="w-4 h-4" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-black text-slate-800 dark:text-white mb-1">
                                            AI sẽ đánh giá những gì?
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                            Độ khớp kỹ năng, kinh nghiệm, học vấn, mức độ phù hợp ngữ nghĩa
                                            và các dấu hiệu bất thường trong CV.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-semibold text-slate-400">
                                    Còn lại hôm nay
                                </span>
                                <span className="text-xs font-black text-primary-600 dark:text-primary-400">
                                    {maxScoresPerDay} lượt
                                </span>
                            </div>

                            <button
                                onClick={handleScore}
                                disabled={isScoring || !selectedJob || !selectedCv}
                                className="w-full py-4 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md shadow-primary-500/20 transition-all active:scale-[0.98]"
                            >
                                {isScoring ? (
                                    <>
                                        <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                                        Đang phân tích...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-5 h-5" />
                                        Bắt đầu phân tích AI
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* CỘT PHẢI: ANIMATION & RESULTS */}
                <div className="lg:col-span-7 h-full">
                    {!isScoring && !result && (
                        <div className="min-h-full flex flex-col items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-sm">
                            <div className="relative w-32 h-32 mb-6 mx-auto">
                                <div className="absolute inset-0 bg-primary-500/10 blur-xl rounded-full"></div>
                                <Bot className="w-full h-full text-slate-300 dark:text-slate-700 relative z-10" strokeWidth={1} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">Chưa có dữ liệu phân tích</h3>
                            <p className="text-slate-500 font-medium max-w-sm mx-auto">Hãy chọn việc làm và CV ở cột bên trái, sau đó nhấn "Bắt đầu phân tích" để AI thực hiện công việc của mình.</p>
                        </div>
                    )}

                    {isScoring && (
                        <div className="min-h-full flex flex-col items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-sm relative overflow-hidden">
                            <div className="absolute inset-0 bg-primary-500/5 animate-pulse"></div>

                            <div className="flex items-center justify-center w-full max-w-md relative z-10 gap-4 sm:gap-8">
                                <div className="w-20 h-28 sm:w-24 sm:h-32 bg-slate-50 dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center relative overflow-hidden">
                                    <FileText className="w-10 h-10 text-primary-500 mb-2" />
                                    <span className="text-[10px] font-bold text-slate-400">YOUR CV</span>
                                    <div className="absolute top-0 left-0 w-full h-1 bg-primary-400 shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-scan-laser" />
                                </div>
                                <div className="flex-1 h-1 bg-slate-100 dark:bg-slate-800 relative overflow-hidden rounded-full">
                                    <div className="absolute top-0 left-0 h-full w-1/3 bg-linear-to-r from-transparent via-primary-500 to-transparent animate-slide-right" />
                                </div>
                                <div className="w-20 h-28 sm:w-24 sm:h-32 bg-slate-50 dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center relative overflow-hidden">
                                    <Briefcase className="w-10 h-10 text-blue-500 mb-2" />
                                    <span className="text-[10px] font-bold text-slate-400">JOB REQ</span>
                                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-400 shadow-[0_0_15px_rgba(99,102,241,0.8)] animate-scan-laser" style={{ animationDelay: '0.5s' }} />
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-slate-800 dark:text-white mt-10 mb-2">Đang phân tích dữ liệu...</h3>
                            <p className="text-slate-500 font-medium">AI đang trích xuất ngữ nghĩa và đối chiếu kỹ năng.</p>
                        </div>
                    )}

                    {!isScoring && result && (() => {
                        const score = result.total_score || 0;
                        const theme = getScoreTheme(score);
                        const breakdown = result.score_breakdown || {};

                        return (
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm animate-in slide-in-from-bottom-4 duration-500">

                                <div className="flex items-center gap-2 mb-8 justify-center pb-6 border-b border-slate-100 dark:border-slate-800">
                                    <Award className={`w-6 h-6 ${theme.ring}`} />
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">Báo Cáo Phân Tích</h3>
                                </div>

                                {/* Khối Gauge & Các chỉ số */}
                                <div className="flex flex-col md:flex-row gap-10 items-center justify-center mb-8">
                                    <div className="text-center shrink-0">
                                        <div className="relative w-40 h-40 mx-auto">
                                            <svg className="w-full h-full transform -rotate-90 drop-shadow-md" viewBox="0 0 48 48">
                                                <circle cx="24" cy="24" r="20" className={`stroke-current ${theme.bg}`} strokeWidth="4" fill="transparent" />
                                                <circle
                                                    cx="24" cy="24" r="20"
                                                    className={`stroke-current ${theme.ring}`}
                                                    strokeWidth="4" fill="transparent"
                                                    strokeDasharray={2 * Math.PI * 20}
                                                    strokeDashoffset={(2 * Math.PI * 20) - (score / 100) * (2 * Math.PI * 20)}
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                <span className={`text-4xl font-black ${theme.ring}`}>{score.toFixed(0)}</span>
                                                <span className={`text-[10px] font-bold mt-1 uppercase tracking-wider ${theme.ring}`}>{theme.label}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="w-full max-w-sm space-y-3">
                                        <ScoreRow icon={Target} label="Kỹ năng chuyên môn" score={breakdown.skills_score} colorClass="text-info-600 bg-info-100" />
                                        <ScoreRow icon={Zap} label="Độ khớp Ngữ nghĩa (AI)" score={breakdown.nlp_score} colorClass="text-primary-600 bg-primary-100" />
                                        <ScoreRow icon={Briefcase} label="Kinh nghiệm làm việc" score={breakdown.experience_score} colorClass="text-warning-600 bg-warning-100" />
                                        <ScoreRow icon={GraduationCap} label="Trình độ Học vấn" score={breakdown.education_score} colorClass="text-success-600 bg-success-100" />
                                    </div>
                                </div>

                                {/* Chi tiết phân tích kỹ năng (Đồng bộ giao diện chi tiết Job) */}
                                <div className="space-y-6 mb-8">
                                    <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                                        <Target className="w-5 h-5 text-primary-500" />
                                        <h4 className="text-base font-black uppercase tracking-wider text-slate-800 dark:text-white">
                                            Đối chiếu với JD (Yêu cầu công việc)
                                        </h4>
                                    </div>
                                    
                                    {result.skill_details && result.skill_details.length > 0 ? (
                                        <div className="space-y-3">
                                            {result.skill_details.map((s: any, idx: number) => (
                                                <div key={idx} className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-4 shadow-sm ${s.matched ? 'bg-success-50/50 dark:bg-success-500/5 border-success-200 dark:border-success-500/20' : 'bg-error-50/50 dark:bg-error-500/5 border-error-200 dark:border-error-500/20'}`}>
                                                    <div className="flex items-start sm:items-center gap-3">
                                                        <div className={`p-2 rounded-lg shrink-0 mt-0.5 sm:mt-0 ${s.matched ? 'bg-success-100 text-success-600 dark:bg-success-500/20 dark:text-success-400' : 'bg-error-100 text-error-600 dark:bg-error-500/20 dark:text-error-400'}`}>
                                                            {s.matched ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center flex-wrap gap-2">
                                                                <span className="font-bold text-base text-slate-800 dark:text-white">{s.skill}</span>
                                                                {s.is_knockout && (
                                                                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-black bg-error-100 text-error-700 dark:bg-error-500/20 dark:text-error-400">
                                                                        Bắt buộc
                                                                    </span>
                                                                )}
                                                                {!s.matched && (
                                                                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-black bg-error-100 text-error-700 dark:bg-error-500/20 dark:text-error-400">
                                                                        Chưa có
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {s.years_experience > 0 && (
                                                                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                                                                    Phát hiện KN: {s.years_experience} năm
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    
                                                    {s.matched && s.confidence > 0 && (
                                                        <div className="shrink-0 text-right sm:text-center px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Độ tin cậy</p>
                                                            <p className="text-sm font-black text-success-600 dark:text-success-400">{Math.round(s.confidence * 100)}%</p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 py-12 text-center text-sm font-medium text-slate-500 bg-slate-50 dark:bg-slate-800/50">
                                            Chưa có đánh giá kỹ năng cho JD này.
                                        </div>
                                    )}
                                </div>

                                {/* Cảnh báo Penalty (Luôn hiển thị) */}
                                {hasRiskWarning({ fraud_analysis: fraudAnalysis }, breakdown) && (
                                    <div className="p-4 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800/50 rounded-2xl flex items-start gap-3">
                                        <AlertTriangle className="w-5 h-5 text-error-500 shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-sm font-bold text-error-700 dark:text-error-400 mb-1">
                                                Cảnh báo rủi ro: Bị trừ {breakdown.penalty_score} điểm.
                                            </p>
                                            <p className="text-xs font-medium text-error-600 dark:text-error-500 leading-relaxed">
                                                {getPenaltyReasons({ fraud_analysis: fraudAnalysis }, breakdown, result) || 'Hệ thống phát hiện dấu hiệu bất thường trong CV của bạn (vd: Font chữ ẩn, màu nền trùng lặp).'}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* AI Mentor: gợi ý viết lại câu văn trong CV theo JD */}
                                <div className="relative mt-8">
                                    {!canUseAiCvReview && (
                                        <ProFeatureLock
                                            title="Mở khóa AI Mentor"
                                            description={`Nâng cấp gói ${unlockPlanName} để AI chỉ ra những câu văn trong CV chưa làm nổi bật sự phù hợp với JD và gợi ý cách viết lại (${AI_MENTOR_COST} Credit/lần).`}
                                            requiredTierName={unlockPlanName}
                                            requiredTierLevel={unlockPlan?.tier_level || 1}
                                        />
                                    )}

                                    <div className={`bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 ${!canUseAiCvReview ? 'filter blur-[6px] pointer-events-none select-none opacity-40 min-h-60' : ''}`}>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                            <h4 className="text-lg font-black flex items-center gap-2 text-primary-600 dark:text-primary-400">
                                                <Bot className="w-6 h-6" /> AI Mentor: Gợi ý sửa câu văn CV
                                            </h4>
                                            {canUseAiCvReview && !mentor && (
                                                <button
                                                    onClick={handleMentor}
                                                    disabled={isMentorLoading || !scoredPair}
                                                    className="px-4 py-1.5 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-60 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors w-fit"
                                                >
                                                    {isMentorLoading
                                                        ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Đang phân tích...</>
                                                        : <><Sparkles className="w-3.5 h-3.5" /> Nhận gợi ý ({AI_MENTOR_COST} Credit)</>}
                                                </button>
                                            )}
                                        </div>

                                        {!mentor ? (
                                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                                AI đọc CV của bạn cùng JD này, chỉ ra những câu còn chung chung hoặc chưa làm nổi bật kỹ năng JD cần, và gợi ý cách viết lại. AI chỉ dùng thông tin có trong CV; chỗ cần số liệu sẽ để <strong>[X]</strong> để bạn tự điền. Phân tích lại cùng CV và JD không bị trừ thêm Credit.
                                            </p>
                                        ) : (
                                            <div className="space-y-4">
                                                {mentor.summary && (
                                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{mentor.summary}</p>
                                                )}

                                                {mentor.missing_skills?.length > 0 && (
                                                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                                                        <span className="font-bold">Kỹ năng JD yêu cầu chưa thấy trong CV:</span> {mentor.missing_skills.join(', ')}.
                                                        {' '}Chỉ bổ sung nếu bạn thật sự có kinh nghiệm với chúng.
                                                    </div>
                                                )}

                                                {mentor.suggestions.map((s, idx) => (
                                                    <div key={idx} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                                                        <p className="text-sm text-slate-500 dark:text-slate-400 line-through decoration-red-400/70">{s.original}</p>
                                                        <ArrowDown className="w-4 h-4 text-slate-400" />
                                                        <p className="text-sm font-semibold text-success-700 dark:text-success-400">{s.rewrite}</p>
                                                        {s.issue && <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Vì sao: {s.issue}</p>}
                                                        {s.jd_keywords?.length > 0 && (
                                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                                {s.jd_keywords.map(k => (
                                                                    <span key={k} className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">{k}</span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })()}
                </div>
            </div>

            {/* Lời mời nâng cấp cho gói chưa mở AI Mentor (hiện cả khi chưa chấm điểm) */}
            {!canUseAiCvReview && (
                <div className="mt-8 bg-white dark:bg-slate-900 rounded-3xl p-8 border border-primary-200 dark:border-primary-800/50 shadow-sm relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 transition-colors">
                    <div className="relative z-10">
                        <h3 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2 mb-2">
                            <Sparkles className="w-6 h-6 text-warning-500" /> AI Mentor: biết câu nào trong CV cần sửa và sửa thế nào
                        </h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-2xl">
                            Nâng cấp gói <strong className="text-slate-800 dark:text-slate-200">{unlockPlanName}</strong> để AI đối chiếu CV với từng JD, chỉ ra câu văn còn chung chung và gợi ý cách viết lại từ chính kinh nghiệm của bạn.
                        </p>
                    </div>
                    <Link href={ROUTES.APPLICANT_BILLING} className="relative z-10 shrink-0 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-md shadow-primary-500/20 transition-all">
                        Nâng cấp ngay
                    </Link>
                </div>
            )}
        </div>
    );
}

function ScoreRow({ icon: Icon, label, score, colorClass }: { icon: any, label: string, score: number, colorClass: string }) {
    const safeScore = score || 0;
    return (
        <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{label}</span>
            </div>
            <div className={`px-2.5 py-1 rounded-lg text-xs font-black ${colorClass}`}>
                {safeScore.toFixed(0)}
            </div>
        </div>
    );
}