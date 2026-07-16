import { createBrowserRouter, RouterProvider, redirect } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginPage } from './pages/login';
import { RegisterPage } from './pages/register';
import { RoomsPage } from './pages/rooms';
import { ChatPage } from './pages/chat';

const queryClient = new QueryClient();

/**
 * App root — composes React Query provider with React Router's data router.
 *
 * Route loaders handle auth guards by reading from localStorage directly:
 * - Auth pages (login/register): redirect to /rooms if already authenticated
 * - Protected pages (rooms/chat): redirect to /login if not authenticated
 * - Root `/`: redirect to /rooms
 *
 * This approach avoids the infinite re-render loop that can occur
 * when using Zustand-backed `<Navigate>` components inside route elements.
 */

function getToken(): string | null {
  return localStorage.getItem('accessToken');
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
    loader: () => {
      if (getToken()) return redirect('/rooms');
      return null;
    },
  },
  {
    path: '/register',
    element: <RegisterPage />,
    loader: () => {
      if (getToken()) return redirect('/rooms');
      return null;
    },
  },
  {
    path: '/rooms',
    loader: () => {
      if (!getToken()) return redirect('/login');
      return null;
    },
    element: <RoomsPage />,
  },
  {
    path: '/chat/:roomId',
    loader: () => {
      if (!getToken()) return redirect('/login');
      return null;
    },
    element: <ChatPage />,
  },
  {
    path: '/',
    loader: () => redirect('/rooms'),
    element: <div />,
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
