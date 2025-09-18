export type Recruiter = {
    recruiter_id: number;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    createdAt: Date;
};

export type Company = {
    company_id: number;
    name: string;
    website?: string;
    industry?: string;
    location?: string;
    size?: string;
    createdAt: Date;
};

export type JobApplication = {
    application_id: number;
    companyId?: number;
    job_title: string;
    job_description?: string;
    salary_range?: string;
    application_date: Date;
    source?: string;
    has_cover_letter: boolean;
    recruiterId?: number;
    current_status: string;
    is_ghosted: boolean;
    ghosted_date?: Date;
    notes?: string;
    job_url?: string;
    priority: string;
    createdAt: Date;
    updatedAt: Date;
};

export type ApplicationStatusHistory = {
    history_id: number;
    applicationId: number;
    from_status?: string;
    to_status: string;
    changed_date: Date;
    notes?: string;
    automated: boolean;
    createdAt: Date;
};

export type ApplicationStage = {
    stage_id: number;
    applicationId: number;
    stage_type: string;
    stage_name: string;
    scheduled_date?: Date;
    completed_date?: Date;
    outcome?: string;
    interviewer?: string;
    duration?: number;
    feedback?: string;
    next_steps?: string;
    createdAt: Date;
    updatedAt: Date;
};

export interface CompanyDetails {
    company_id: number;
    name: string;
}

export interface ApplicationWithHistory extends Omit<JobApplication, 'application_date' | 'createdAt' | 'updatedAt' | 'ghosted_date'> {
    application_id: number;
    companyId?: number;
    company?: CompanyDetails;
    job_title: string;
    position_title: string;
    company_name?: string;
    current_status: string;
    has_cover_letter: boolean;
    is_ghosted: boolean;
    application_date: string;
    ghosted_date?: string;
    notes?: string;
    priority: string;
    salary_range?: string;
    source?: string;
    job_url?: string;
    createdAt?: string;
    updatedAt?: string;
    statusHistory?: Array<{
        from_status: string | null;
        to_status: string;
        changed_date: string;
        automated: boolean;
        notes: string | null;
    }>;
}

export type ApplicationWithRelations = JobApplication & {
    company?: Company;
    recruiter?: Recruiter;
    statusHistory: ApplicationStatusHistory[];
    applicationStages: ApplicationStage[];
};

export enum ApplicationStatus {
    APPLIED = "APPLIED",
    UNDER_REVIEW = "UNDER_REVIEW",
    PHONE_SCREEN = "PHONE_SCREEN",
    CODING_TEST = "CODING_TEST",
    FIRST_INTERVIEW = "FIRST_INTERVIEW",
    SECOND_INTERVIEW = "SECOND_INTERVIEW",
    TECHNICAL_INTERVIEW = "TECHNICAL_INTERVIEW",
    REFERENCE_CHECK = "REFERENCE_CHECK",
    OFFER_RECEIVED = "OFFER_RECEIVED",
    OFFER_ACCEPTED = "OFFER_ACCEPTED",
    OFFER_DECLINED = "OFFER_DECLINED",
    REJECTED = "REJECTED",
    WITHDRAWN = "WITHDRAWN",
    GHOSTED = "GHOSTED",
    NO_RESPONSE = "NO_RESPONSE"
}

export type RecruitingFormInput = {
    companyId?: number | null;
    job_title: string;
    job_description?: string;
    salary_range?: string;
    application_date: Date;
    source?: string;
    has_cover_letter: boolean;
    recruiterId?: number;
    current_status: string;
    is_ghosted: boolean;
    ghosted_date?: Date;
    notes?: string;
    job_url?: string;
    priority: string;
    // application_id, createdAt, updatedAt are usually handled by the backend or derived.
    // So, we might exclude them from the direct form input type if they are not directly editable.
};