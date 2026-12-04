export interface EmployeeSummary {
    id: number;
    employee_code: string;
    full_name: string;
    department_id: number;
    department_name?: string | null;
    position_id: number;
    position_name?: string | null;
    annual_leave_remaining: number;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    roles: string[];
    permissions: string[];
    employee: EmployeeSummary | null;
}

export interface NotificationItem {
    id: string;
    data: {
        title?: string;
        message?: string;
        category?: string;
        action_url?: string | null;
    };
    read_at: string | null;
    created_at: string;
}

export interface SharedProps {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        success?: string | null;
        error?: string | null;
    };
    unreadNotificationsCount: number;
    recentNotifications: NotificationItem[];
    [key: string]: unknown;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
}

export interface Department {
    id: number;
    code: string;
    name: string;
    description?: string | null;
    head_employee_id?: number | null;
    head_employee?: { id: number; full_name: string } | null;
    is_active?: boolean;
}

export interface Position {
    id: number;
    department_id: number;
    department?: { id: number; name: string } | null;
    code: string;
    name: string;
    level?: string;
    base_salary_min?: string | number | null;
    base_salary_max?: string | number | null;
    is_active?: boolean;
}

export interface OfficeLocation {
    id: number;
    code: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    radius_meters: number;
    allowed_ips?: string[] | null;
    is_strict_ip: boolean;
    is_active: boolean;
}

export interface WorkSchedule {
    id: number;
    code: string;
    name: string;
    clock_in_time: string;
    clock_out_time: string;
    late_tolerance_minutes: number;
    early_leave_tolerance_minutes?: number;
    work_days: number[];
    is_default?: boolean;
    is_active?: boolean;
}

export interface JobPosting {
    id: number;
    department_id: number;
    position_id: number;
    office_location_id?: number | null;
    title: string;
    slug: string;
    employment_type: string;
    work_mode: string;
    salary_min?: string | number | null;
    salary_max?: string | number | null;
    show_salary: boolean;
    quota: number;
    description: string;
    requirements: string;
    benefits?: string | null;
    status: 'draft' | 'published' | 'closed';
    published_at?: string | null;
    closing_date?: string | null;
    applicants_count?: number;
    department?: Department | null;
    position?: Position | null;
    office_location?: OfficeLocation | null;
}

export interface Interview {
    id: number;
    applicant_id?: number;
    stage_name: string;
    scheduled_at: string;
    duration_minutes: number;
    method: 'offline' | 'online';
    method_label?: string;
    location_address?: string | null;
    meeting_or_maps_url: string;
    pic_name: string;
    pic_phone?: string | null;
    hr_notes?: string | null;
    candidate_response: 'pending' | 'confirmed' | 'reschedule_requested' | 'cancelled';
    candidate_response_label?: string;
    candidate_notes?: string | null;
    responded_at?: string | null;
}

export interface PkwtContract {
    id: number;
    contract_number: string;
    department_id?: number;
    position_id?: number;
    department?: Department | { name: string } | string | null;
    position?: Position | { name: string } | string | null;
    base_salary: string | number;
    allowance: string | number;
    start_date: string;
    end_date: string;
    work_location?: string | null;
    pdf_status: string;
    pdf_ready?: boolean;
    download_url?: string | null;
    candidate_status: 'pending' | 'accepted' | 'declined';
    candidate_status_label?: string;
    candidate_signed_name?: string | null;
    candidate_notes?: string | null;
    candidate_responded_at?: string | null;
}

export interface Applicant {
    id: number;
    job_posting_id: number;
    tracking_token: string;
    application_code: string;
    full_name: string;
    email: string;
    phone?: string;
    nik?: string;
    birth_place?: string;
    birth_date?: string;
    gender?: string;
    address?: string;
    last_education: string;
    institution?: string | null;
    years_of_experience: number;
    expected_salary?: string | number | null;
    portfolio_url?: string | null;
    cover_letter?: string | null;
    cv_original_name?: string;
    stage: string;
    hr_notes?: string | null;
    rejection_reason?: string | null;
    applied_at: string;
    hired_at?: string | null;
    converted_at?: string | null;
    interviews_count?: number;
    job_posting?: JobPosting | null;
    interviews?: Interview[];
    pkwt_contracts?: PkwtContract[];
    latest_pkwt_contract?: PkwtContract | null;
    employee?: { id: number; employee_code: string } | null;
}

export interface Employee {
    id: number;
    user_id?: number | null;
    employee_code: string;
    nik?: string;
    full_name: string;
    email: string;
    phone?: string;
    department_id: number;
    position_id: number;
    manager_id?: number | null;
    office_location_id?: number | null;
    work_schedule_id?: number | null;
    employment_status: string;
    marital_status: string;
    join_date: string;
    contract_end_date?: string | null;
    base_salary: string | number;
    fixed_allowance: string | number;
    annual_leave_quota: number;
    annual_leave_used: number;
    is_active: boolean;
    department?: Department | null;
    position?: Position | null;
    office_location?: OfficeLocation | null;
    manager?: { id: number; full_name: string } | null;
}

export interface Attendance {
    id: number;
    employee_id: number;
    attendance_date: string;
    clock_in_at?: string | null;
    clock_out_at?: string | null;
    clock_in_distance_meters?: string | number | null;
    clock_in_ip?: string | null;
    status: string;
    late_minutes: number;
    early_leave_minutes: number;
    work_duration_minutes: number;
    notes?: string | null;
    employee?: Employee | null;
    office_location?: { id: number; name: string } | null;
}
