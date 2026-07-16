import { LoginForm } from '../components/auth/login-form';

export function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border p-6 shadow">
        <LoginForm />
      </div>
    </div>
  );
}
