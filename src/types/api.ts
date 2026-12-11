export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  is_verified: boolean;
  is_super_admin: boolean;
  last_login_at?: string | null;
}

export interface Membership {
  organization_id: string;
  organization_name: string;
  organization_slug: string;
  role_name: string;
  is_active: boolean;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface DashboardAnalytics {
  as_of_date: string;
  total_employees: number;
  present_today: number;
  absent_today: number;
  late_today: number;
  currently_working: number;
  pending_leave_requests: number;
  pending_timesheets: number;
  average_work_hours: number;
  total_overtime_hours: number;
  weekly_trend: Array<{
    work_date: string;
    present_count: number;
    late_count: number;
    half_day_count: number;
  }>;
  department_breakdown: Array<{
    department_id: string | null;
    department_name: string;
    total_employees: number;
    present_count: number;
  }>;
}
