import { RegisterForm } from '../components/auth/register-form';
import { Navigate } from 'react-router';
import { useAuthStore } from '../stores/auth-store';

export function RegisterPage() {
  const isAuth = useAuthStore((s) => !!s.accessToken);
  if (isAuth) return <Navigate to="/rooms" replace />;
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border p-6 shadow">
        <RegisterForm />
      </div>
    </div>
  );
}
