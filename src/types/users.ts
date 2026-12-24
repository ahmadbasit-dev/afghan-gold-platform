export type UserRole =
  | "super_admin"
  | "admin"
  | "gold_manager"
  | "member_manager"
  | "report_manager";

export interface DashboardUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}