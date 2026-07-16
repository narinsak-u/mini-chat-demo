import { createBrowserRouter, RouterProvider, redirect } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginPage } from './pages/login';
import { RegisterPage } from './pages/register';
import { RoomsPage } from './pages/rooms';
import { ChatPage } from './pages/chat';

const queryClient = new QueryClient();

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
    element: null,
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
