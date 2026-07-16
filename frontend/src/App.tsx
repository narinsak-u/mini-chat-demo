import { createBrowserRouter, RouterProvider, Navigate } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginPage } from './pages/login';
import { RegisterPage } from './pages/register';
import { RoomsPage } from './pages/rooms';
import { ChatPage } from './pages/chat';
import { useAuthStore } from './stores/auth-store';

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuth = useAuthStore((s) => !!s.accessToken);
  if (!isAuth) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/rooms',
    element: <ProtectedRoute><RoomsPage /></ProtectedRoute>,
  },
  {
    path: '/chat/:roomId',
    element: <ProtectedRoute><ChatPage /></ProtectedRoute>,
  },
  {
    path: '/',
    element: <Navigate to="/rooms" replace />,
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
