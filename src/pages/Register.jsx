import { LogoMark } from '../components/Logo.jsx';
import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useAuth, homeFor } from '../lib/AuthContext.jsx';
import { Field, Input, PasswordInput } from '../components/Field.jsx';

// The API expects international format, e.g. +2348012345678. Accept 0803... and 234803... too.
function toE164(raw) {
  const d = raw.replace(/[\s()-]/g, '');
  if (/^0\d{10}$/.test(d)) return '+234' + d.slice(1);
  if (/^234\d{10}$/.test(d)) return '+' + d;
  return d;
}

export default function Register() {
  const { isLoggedIn, user, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(searchParams.get('as') === 'technician' ? 'TECHNICIAN' : 'CUSTOMER');
  const isTech = role === 'TECHNICIAN';
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isLoggedIn) return <Navigate to={homeFor(user?.role)} replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password,
      phone: toE164(form.phone),
      role,
    };

    try {
      const { data } = await api.post('/auth/register', payload);
      login(data.accessToken, data.user);
      // Technicians set up their business profile first; customers go straight in.
      navigate(role === 'TECHNICIAN' ? '/tech/profile' : '/home');
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const map = {};
        err.errors.forEach((fe) => { map[fe.field] = fe.message; });
        setFieldErrors(map);
      }
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-2">
      <aside
        className="hidden md:flex items-center justify-center bg-steel bg-cover bg-center"
        style={{ backgroundImage: 'url(/img/auth-bg.webp)' }}
        aria-hidden="true"
      >
        <img src="/img/blob.webp" alt="" className="w-[70%] max-w-[460px] select-none" />
      </aside>
      <div className="px-4 pt-2 md:px-12 md:flex md:items-center md:justify-center bg-steel">
      <div className="w-full max-w-[480px] mx-auto md:py-10">
      <div className="py-7 pb-2">
        <LogoMark size={64} className="mb-4" />
        <h1 className="font-display text-ink text-[22px] font-semibold mb-1">{isTech ? 'Join as a technician' : 'Create your account'}</h1>
        <p className="text-ink-mute text-[13px]">{isTech ? 'Get repair requests from customers near you' : 'Find a verified technician in minutes'}</p>
      </div>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-[9px] bg-steel-dim mb-4" role="group" aria-label="Account type">
        {[['CUSTOMER', 'I need a repair'], ['TECHNICIAN', "I'm a technician"]].map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setRole(val)}
            aria-pressed={role === val}
            className={`py-2 rounded-xl text-[13px] font-semibold ${role === val ? 'bg-paper text-brand shadow-sm' : 'text-ink-mute'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <Field label="Full name" htmlFor="fullName" error={fieldErrors.fullName}>
          <Input id="fullName" required minLength={2} maxLength={100} placeholder="Frankiecode Shagba"
            value={form.fullName} onChange={set('fullName')} />
        </Field>
        <Field label="Email" htmlFor="email" error={fieldErrors.email}>
          <Input id="email" type="email" required autoComplete="email" placeholder="info@frankiecode.org"
            value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Phone number" htmlFor="phone" hint="Nigerian mobile number, e.g. 0803..., 0703..., or +234803..." error={fieldErrors.phone}>
          <Input id="phone" required placeholder="0803 123 4567" value={form.phone} onChange={set('phone')} />
        </Field>
        <Field label="Password" htmlFor="password" error={fieldErrors.password}>
          <PasswordInput id="password" required minLength={8} autoComplete="new-password"
            placeholder="At least 8 characters" value={form.password} onChange={set('password')} />
        </Field>
        {error && <div className="field-error mb-2.5">{error}</div>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creating account…' : isTech ? 'Create technician account' : 'Create account'}
        </button>
      </form>

      <p className="text-center text-[13px] text-ink-mute mt-4">
        Already have an account? <Link to="/login" className="text-brand font-semibold">Sign in</Link>
      </p>
      </div>
      </div>
    </div>
  );
}
