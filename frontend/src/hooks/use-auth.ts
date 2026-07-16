import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth';
import { useNavigate } from 'react-router';

/**
 * Auth hooks — wrap API calls with React Query mutations.
 * On success, tokens are saved to localStorage (React Router loaders read from there).
 */

/** Log out: clear tokens and redirect to login. */
export function useLogout() {
  const navigate = useNavigate();
  return () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };
}

/** Log in: POST /auth/login → save tokens → navigate to rooms. */
export function useLogin() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      navigate('/rooms');
    },
  });
}

/** Register: POST /auth/register → save tokens → navigate to rooms. */
export function useRegister() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      navigate('/rooms');
    },
  });
}
