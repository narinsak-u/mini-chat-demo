/** A registered user in the system. This is the pure domain entity with no framework dependencies. */
export interface User {
  id: string;
  username: string;
  email: string;
  /** bcrypt hash of the user's password — never exposed outside infrastructure. */
  passwordHash: string;
  avatar: string | null;
  createdAt: Date;
}

/** Public user data returned by the API — omits the password hash. */
export type UserPublic = Omit<User, 'passwordHash'>;
