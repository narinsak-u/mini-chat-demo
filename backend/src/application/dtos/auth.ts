export interface RegisterDTO {
  username: string;
  email: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: { id: string; username: string; email: string; avatar: string | null };
  accessToken: string;
  refreshToken: string;
}
