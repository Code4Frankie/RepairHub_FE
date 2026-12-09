import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import { formatDate } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Ticket, TicketRow, Avatar, SkeletonCards } from '../components/ui.jsx';

export default function Profile() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  if (!user) return <Shell title="Profile" activePath={location.pathname}><SkeletonCards n={2} /></Shell>;

  return (
    <Shell title="Profile" activePath={location.pathname}>
      <Ticket noPerf className="text-center mb-5">
        <Avatar name={user.fullName} size={56} />
        <div className="mx-auto" />
        <div className="font-display text-ink text-lg mt-2">{user.fullName}</div>
        <div className="text-ink-mute text-[13px]">{user.email}</div>
        <div className="text-ink-mute text-xs mt-1">Member since {formatDate(user.createdAt)}</div>
      </Ticket>

      <Ticket noPerf className="mb-5">
        <TicketRow><span className="text-ink-mute text-[13px]">Phone</span><span className="text-[13px]">{user.phone || '—'}</span></TicketRow>
        <TicketRow className="mt-1.5"><span className="text-ink-mute text-[13px]">Account type</span><span className="text-[13px]">{{ TECHNICIAN: 'Technician', ADMIN: 'Administrator' }[user.role] || 'Customer'}</span></TicketRow>
      </Ticket>

      {user.role === 'TECHNICIAN' && (
        <Link to="/tech/profile" className="btn-outline mb-3 inline-flex">Business profile and approval status</Link>
      )}

      <button className="btn-outline border-alert text-alert" onClick={handleLogout}>Log out</button>
    </Shell>
  );
}
