import { UserRole, AuditAction } from "./common";

export interface User {
    id: string;
    email: string;
    full_name: string;

    avatar_url?: string;
    original_avatar_url?: string;

    role: UserRole;
    company_id?: string;
    department_id?: string;

    job_title_internal?: string;
    extension_phone?: string;
    phone?: string;
    bio?: string;

    /** Language of the e-mails; null until the web app saved it. */
    language?: 'vi' | 'en' | null;

    /** Consent to ask again after a policy change ("ask"), or a change to show once ("notice"). */
    policy?: { ask?: string[]; version?: string; notice?: string } | null;
    /** The applicant withdrew the consent to data processing. */
    processing_stopped_at?: string | null;
    /** HR: the company asked to stop using Verisem. */
    company_closes_at?: string | null;

    is_verified: boolean;
    email_verified_at?: string;

    is_active: boolean;
    banned_reason?: string;
    banned_at?: string;
    banned_by_admin_id?: string;

    last_login_at?: string;
    created_at: string;
    updated_at?: string;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
}