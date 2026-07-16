import { LoginForm } from '../components/auth/login-form';

/** Login page — centered form, redirects to /rooms if already authenticated (via route loader). */
export function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border p-6 shadow">
        <LoginForm />
      </div>
    </div>
  );
}
