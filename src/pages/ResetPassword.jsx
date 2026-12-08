import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { Field, PasswordInput } from '../components/Field.jsx';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();
  const { toast } = useToast();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (password !== confirm) {
      setFieldErrors({ confirm: 'The two passwords do not match' });
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/password-reset/confirm', { token, newPassword: password });
      toast('Password changed. Please log in.', 'success');
      navigate('/login');
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const map = {};
        err.errors.forEach((fe) => { map[fe.field === 'newPassword' ? 'password' : fe.field] = fe.message; });
        setFieldErrors(map);
      }
      setError(err instanceof ApiError ? err.message : 'Could not reset your password. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[480px] mx-auto min-h-screen px-4 pt-2">
      <div className="text-center py-7 pb-2">
        <img src="/logo-320.png" alt="RepairHub logo" className="w-[84px] h-[84px] object-contain mx-auto mb-3.5" />
        <h1 className="font-display text-ink text-[22px] font-semibold mb-1">Choose a new password</h1>
        <p className="text-ink-mute text-[13px]">Use at least 8 characters.</p>
      </div>

      {!token ? (
        <div className="border border-line rounded-[7px] bg-paper p-4 text-center">
          <div className="font-semibold text-ink text-sm mb-1">This reset link is not valid</div>
          <p className="text-ink-mute text-[13px] mb-3">Open the link from your email again, or ask for a new one.</p>
          <Link to="/forgot-password" className="btn-primary btn-sm inline-flex">Request a new link</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <Field label="New password" htmlFor="password" error={fieldErrors.password}>
            <PasswordInput id="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm" error={fieldErrors.confirm}>
            <PasswordInput id="confirm" required minLength={8} autoComplete="new-password" placeholder="Type it again"
              value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          {error && <div className="field-error mb-2.5">{error}</div>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving…' : 'Change password'}
          </button>
          <p className="text-center text-[13px] text-ink-mute mt-4">
            Link expired? <Link to="/forgot-password" className="text-brand font-semibold">Request a new one</Link>
          </p>
        </form>
      )}
    </div>
  );
}
