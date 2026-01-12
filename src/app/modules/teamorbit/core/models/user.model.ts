export interface User {
    id: number;
    email: string;
    full_name: string;
    role: string;
    is_active: boolean;
    joined_at: string;
    last_login?: string;
}

export interface UserFilters {
  search: string;
  role: string;
  is_active: string;
  date_from: string;
  date_to: string;
}

interface UserStatistics {
  total_users: number;
  active_users: number;
  inactive_users: number;
  users_by_role: { [key: string]: number };
  users_by_month?: Array<{ month: string; count: number }>;
}