export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  avatar: string | null;
  createdAt: Date;
}

export type UserPublic = Omit<User, 'passwordHash'>;
