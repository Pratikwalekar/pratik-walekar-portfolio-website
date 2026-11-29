export type Role = "SUPER_ADMIN" | "USER";
export type UserStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: Role;
  status?: UserStatus;
  username?: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
