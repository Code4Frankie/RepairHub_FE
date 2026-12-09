import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { formatDate, humanize } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Field, Input, PasswordInput } from '../components/Field.jsx';
import { Ticket, TicketRow, Chip, Avatar, SkeletonCards, EmptyState } from '../components/ui.jsx';

const TABS = [
  { value: '', label: 'All' },
  { value: 'CUSTOMER', label: 'Customers' },
  { value: 'TECHNICIAN', label: 'Technicians' },
  { value: 'ADMIN', label: 'Admins' },
];

// The API expects international format, e.g. +2348012345678.
function toE164(raw) {
  const d = raw.replace(/[\s()-]/g, '');
  if (/^0\d{10}$/.test(d)) return '+234' + d.slice(1);
  if (/^234\d{10}$/.test(d)) return '+' + d;
  return d;
}

export default function AdminUsers() {
  const location = useLocation();
  const { toast } = useToast();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [list, setList] = useState(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Wait a moment after typing before searching.
  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    setList(null);
    setError('');
    api.get('/admin/users', { role, q: search, limit: 50 })
      .then(({ data, meta }) => { setList(data.items); setTotal(meta?.total ?? data.items.length); })
      .catch((e) => setError(e.message));
  }, [role, search, reload]);

  async function addAdmin(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api.post('/admin/users', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: toE164(form.phone),
        password: form.password,
      });
      toast('Admin added', 'success');
      setAdding(false);
      setForm({ fullName: '', email: '', phone: '', password: '' });
      setReload((n) => n + 1);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not add the admin');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Shell title="Users" activePath={location.pathname}>
      {!adding && (
        <button className="btn-primary mb-4" onClick={() => setAdding(true)}>+ Add an admin</button>
      )}

      {adding && (
        <Ticket noPerf>
          <div className="font-medium text-ink text-[15px] mb-3">New admin</div>
          <form onSubmit={addAdmin}>
            <Field label="Full name" htmlFor="an"><Input id="an" required minLength={2} maxLength={100} placeholder="Frankiecode Shagba" value={form.fullName} onChange={set('fullName')} /></Field>
            <Field label="Email" htmlFor="ae"><Input id="ae" type="email" required placeholder="info@frankiecode.org" value={form.email} onChange={set('email')} /></Field>
            <Field label="Mobile number" htmlFor="ap"><Input id="ap" type="tel" required placeholder="08012345678" value={form.phone} onChange={set('phone')} /></Field>
            <Field label="Temporary password" htmlFor="ak" hint="At least 8 characters. Share it privately and ask them to change it."><PasswordInput id="ak" required minLength={8} autoComplete="new-password" value={form.password} onChange={set('password')} /></Field>
            {formError && <div className="field-error mb-2.5">{formError}</div>}
            <div className="flex gap-2">
              <button type="submit" className="btn-primary btn-sm" disabled={saving}>{saving ? 'Adding…' : 'Add admin'}</button>
              <button type="button" className="btn-outline btn-sm" onClick={() => { setAdding(false); setFormError(''); }}>Cancel</button>
            </div>
          </form>
        </Ticket>
      )}

      <Input type="search" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
      <div className="flex gap-2 flex-wrap my-3.5">
        {TABS.map((t) => (
          <button key={t.value || 'all'} type="button" onClick={() => setRole(t.value)}>
            <Chip selected={role === t.value}>{t.label}</Chip>
          </button>
        ))}
      </div>

      {!list && !error && <SkeletonCards n={3} />}
      {error && <EmptyState icon="⚠️" text={error} />}
      {list && (
        <>
          <div className="text-ink-mute text-xs mb-2">{total} {total === 1 ? 'user' : 'users'}</div>
          {list.length ? list.map((u) => (
            <Ticket key={u.id} noPerf>
              <div className="flex items-center gap-3">
                <Avatar name={u.fullName} />
                <div className="flex-1 min-w-0">
                  <TicketRow>
                    <span className="font-medium text-ink truncate">{u.fullName}</span>
                    <span className="badge-open">{humanize(u.role)}</span>
                  </TicketRow>
                  <div className="text-ink-mute text-[13px] truncate">{u.email}</div>
                  <div className="text-ink-mute text-xs">{u.phone}{u.createdAt ? ` · Joined ${formatDate(u.createdAt)}` : ''}</div>
                </div>
              </div>
            </Ticket>
          )) : <EmptyState icon="👥" text="No users found" />}
        </>
      )}
    </Shell>
  );
}
