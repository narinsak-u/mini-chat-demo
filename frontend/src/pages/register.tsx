import { RegisterForm } from '../components/auth/register-form';

export function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border p-6 shadow">
        <RegisterForm />
      </div>
    </div>
  );
}
