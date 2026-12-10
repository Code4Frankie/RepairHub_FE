import { LogoMark } from '../components/Logo.jsx';
import React, { useState } from 'react';
import { Link, Navigate, useSearchParams, useNavigate } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useAuth, homeFor } from '../lib/AuthContext.jsx';
import { Field, Input, PasswordInput } from '../components/Field.jsx';

export default function Login() {
  const { isLoggedIn, user, login } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isLoggedIn) return <Navigate to={homeFor(user?.role)} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email: email.trim(), password });
      if (!['CUSTOMER', 'TECHNICIAN', 'ADMIN'].includes(data.user.role)) {
        setError('This account type cannot use this app.');
        return;
      }
      login(data.accessToken, data.user);
      navigate(searchParams.get('next') || homeFor(data.user.role));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden bg-steel bg-cover bg-center flex items-center justify-center px-4 py-8"
      style={{ backgroundImage: 'url(/img/auth-bg.webp)' }}
    >
      <img src="/img/circles.webp" alt="" aria-hidden="true" className="hidden md:block absolute -right-28 -top-16 w-[560px] pointer-events-none select-none" />
      <div className="relative w-full max-w-[460px] rounded-[32px] bg-white/75 backdrop-blur-xl border border-white shadow-[0_20px_60px_rgba(22,71,236,0.12)] px-6 py-8 md:px-12 md:py-12">
        <div className="text-center mb-6">
          <LogoMark size={56} className="mb-4" />
          <h1 className="font-display text-ink text-[26px] font-bold mb-1">Welcome back</h1>
          <p className="text-ink-mute text-[14px]">Sign in with the same account you use in the app.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Field label="Email address" htmlFor="email">
            <Input id="email" type="email" required autoComplete="email" placeholder="info@frankiecode.org"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Password" htmlFor="password">
            <PasswordInput id="password" required autoComplete="current-password" placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <div className="text-right -mt-2 mb-4">
            <Link to="/forgot-password" className="text-ink-mute font-medium text-[13px] hover:text-brand">Forgot password?</Link>
          </div>
          {error && <div className="field-error mb-2.5">{error}</div>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-[14px] text-ink-mute mt-5">
          New to RepairHub?{' '}
          <Link to="/welcome" className="text-brand font-semibold underline underline-offset-4">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
