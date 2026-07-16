/** Request body for POST /auth/register. */
export interface RegisterDTO {
  username: string;
  email: string;
  password: string;
}

/** Request body for POST /auth/login. */
export interface LoginDTO {
  email: string;
  password: string;
}

/** Response body returned by register, login, and refresh endpoints. */
export interface AuthResponse {
  user: { id: string; username: string; email: string; avatar: string | null };
  accessToken: string;
  refreshToken: string;
}
