import type { DoNotContactLabel } from "@/features/workspace/workspace.service";
import { LocationDetail } from "./job";

export enum ParsingStatus {
    PENDING = "pending",
    SUCCESS = "success",
    FAILED = "failed"
}

export interface SkillMatch {
    skill_id?: string;
    name: string;
}

export interface FraudAnalysis {
    detected: boolean;
    risk_score: number;
    penalty: number;
    reasons: string[];
    evidence: any[];
}

export interface CandidateInfo {
    full_name?: string;
    email?: string;
    phone?: string;
    current_location?: LocationDetail; // Tự động sử dụng cấu trúc chuẩn
    github?: string;
    linkedin?: string;
    portfolio: string[];
    education_level: string;
    years_of_experience: number;
    skill_experience: Record<string, number>;
    job_hops: number;
    gap_months: number;
    fraud_analysis?: FraudAnalysis;
}

export interface CV {
    id: string;
    owner_user_id: string;
    filename: string;
    file_url: string;
    display_name: string;

    candidate_info: CandidateInfo;
    extracted_skills: SkillMatch[];

    is_primary: boolean;
    /** The applicant's explanation of a warning on this CV; HR reads it. */
    warning_reply?: { text: string; at: string } | null;
    parsing_status: ParsingStatus;
    parsing_error?: string;

    created_at: string;
    updated_at?: string;
}

// Bổ sung interface cho trang Profile của Ứng viên (dựa theo ApplicantProfileDB)
export interface ApplicantProfile {
    id: string;
    user_id: string;

    headline?: string;
    desired_job_titles: string[];

    expected_salary_min?: number;
    expected_salary_max?: number;
    currency: string;

    current_location?: LocationDetail;
    preferred_locations: LocationDetail[];
    willing_to_relocate: boolean;
    availability_date?: string; // Date ISO string

    github?: string;
    linkedin?: string;
    portfolio: string[];

    primary_cv_document_id?: string;

    created_at: string;
    updated_at?: string;
}
/** Một dòng trong Kho hồ sơ (P3 nhóm 3, phương án A mở rộng): một người, từ 1 hoặc 2 nguồn. */
export type PoolSource = 'hr_upload' | 'applied';

export interface PoolApplication {
    application_id: string;
    job_id: string;
    job_title: string;
    status: string;
    applied_at?: string;
}

export interface PoolCandidate extends Omit<CV, 'owner_user_id' | 'is_primary' | 'parsing_status'> {
    /** Khóa của người trong kho, dùng để gắn nhãn. */
    pool_key: string;
    /** CV do HR tải lên (nếu có), dùng để xóa khỏi kho. */
    hr_cv_id: string | null;
    applicant_user_id: string | null;
    uploaded_by_user_id?: string | null;
    sources: PoolSource[];
    applications: PoolApplication[];
    tags: string[];
    pool_note: string | null;
    /** Nhãn "Không liên hệ nữa" của công ty với người này. */
    do_not_contact?: DoNotContactLabel | null;
    /** Các file CV trước đó, mới nhất trước. */
    previous_versions?: { filename?: string | null; file_url?: string | null; uploaded_at?: string | null; replaced_at?: string | null }[];
    /** Mọi đơn ứng tuyển của người này đều đã rút. */
    is_withdrawn: boolean;
}
