import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { Field, Input } from '../components/Field.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/password-reset/request', { email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send the reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[480px] mx-auto min-h-screen px-4 pt-2">
      <div className="text-center py-7 pb-2">
        <img src="/logo-320.png" alt="RepairHub logo" className="w-[84px] h-[84px] object-contain mx-auto mb-3.5" />
        <h1 className="font-display text-ink text-[22px] font-semibold mb-1">Forgot your password?</h1>
        <p className="text-ink-mute text-[13px]">Enter your email and we will send you a link to reset it.</p>
      </div>

      {sent ? (
        <div className="border border-line rounded-[7px] bg-paper p-4 text-center">
          <div className="text-2xl mb-2">📧</div>
          <div className="font-semibold text-ink text-sm mb-1">Check your email</div>
          <p className="text-ink-mute text-[13px]">
            If an account exists for <span className="text-ink">{email.trim()}</span>, a reset link is on its way. It may take a few minutes, so check your spam folder too.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" required autoComplete="email" placeholder="you@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          {error && <div className="field-error mb-2.5">{error}</div>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="text-center text-[13px] text-ink-mute mt-4">
        <Link to="/login" className="text-brand font-semibold">Back to log in</Link>
      </p>
    </div>
  );
}
