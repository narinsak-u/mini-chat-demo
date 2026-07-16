import { LoginForm } from '../components/auth/login-form';
import { Navigate } from 'react-router';
import { useAuthStore } from '../stores/auth-store';

export function LoginPage() {
  const isAuth = useAuthStore((s) => !!s.accessToken);
  if (isAuth) return <Navigate to="/rooms" replace />;
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border p-6 shadow">
        <LoginForm />
      </div>
    </div>
  );
}
