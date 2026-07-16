import { useState } from 'react';
import { useRegister } from '../../hooks/use-auth';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Link, useNavigate } from 'react-router';

/** Register form — validates locally, submits to /auth/register, navigates to /rooms on success. */
export function RegisterForm() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const register = useRegister();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate({ username, email, password }, { onSuccess: () => navigate('/rooms') });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold">Register</h1>
      {register.error && <p className="text-red-500">{(register.error as Error).message}</p>}
      <div>
        <label className="block text-sm font-medium">Username</label>
        <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium">Email</label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium">Password</label>
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <Button type="submit" disabled={register.isPending}>
        {register.isPending ? 'Registering...' : 'Register'}
      </Button>
      <p className="text-sm text-gray-500">
        Already have an account? <Link to="/login" className="text-blue-600">Login</Link>
      </p>
    </form>
  );
}
