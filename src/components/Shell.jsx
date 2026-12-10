import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import { LogoMark } from './Logo.jsx';

const ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  repairs: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z" /></>,
  inbox: <><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></>,
  jobs: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12h6M9 16h6" /></>,
  shield: <path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6z" />,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6z" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2 .6 3.5 2.4 3.5 5.7" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>,
};

export function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const NAV_ITEMS = [
  { href: '/home', icon: 'home', label: 'Dashboard', match: ['/home', '/'] },
  { href: '/requests', icon: 'repairs', label: 'Repairs', match: ['/requests', '/request', '/jobs', '/job', '/claims', '/claim'] },
  { href: '/profile', icon: 'user', label: 'Profile', match: ['/profile'] },
];

const ADMIN_NAV_ITEMS = [
  { href: '/admin', icon: 'check', label: 'Approvals', match: ['/admin/technician', '/admin'] },
  { href: '/admin/claims', icon: 'shield', label: 'Claims', match: ['/admin/claims', '/claim'] },
  { href: '/admin/jobs', icon: 'jobs', label: 'Jobs', match: ['/admin/jobs', '/admin/job'] },
  { href: '/admin/users', icon: 'users', label: 'Users', match: ['/admin/users'] },
  { href: '/profile', icon: 'user', label: 'Profile', match: ['/profile'] },
];

const TECH_NAV_ITEMS = [
  { href: '/tech', icon: 'inbox', label: 'Inbox', match: ['/tech'] },
  { href: '/jobs', icon: 'repairs', label: 'My jobs', match: ['/jobs', '/job', '/claims', '/claim'] },
  { href: '/profile', icon: 'user', label: 'Profile', match: ['/profile'] },
];

export function TopBar({ title, back = false, actionIcon, onAction, actionHref, showDot = false }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const hasAction = Boolean(actionIcon);
  const initial = (user?.fullName || '?')[0]?.toUpperCase();
  const homeHref = user?.role === 'TECHNICIAN' ? '/tech' : user?.role === 'ADMIN' ? '/admin' : '/home';
  return (
    <div className="sticky top-0 z-20 bg-steel text-ink">
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-3.5 md:py-5 flex items-center gap-3 min-h-[60px]">
        {back ? (
          <button
            aria-label="Back"
            onClick={() => navigate(-1)}
            className="text-xl leading-none w-8 text-left md:w-11 md:h-11 md:rounded-full md:bg-white md:shadow-sm md:flex md:items-center md:justify-center md:text-lg"
          >←</button>
        ) : (
          <LogoMark size={34} />
        )}
        <h1 className={`text-[17px] md:text-[18px] text-ink flex-1 font-medium ${back ? 'text-center md:text-left' : ''}`}>{title}</h1>
        {back && !hasAction && <span className="w-8 md:hidden" />}
        {back && !hasAction && (
          <Link to={homeHref} aria-label="Home" className="hidden md:flex w-11 h-11 rounded-full bg-white shadow-sm items-center justify-center text-ink">
            <Icon name="home" size={20} />
          </Link>
        )}
        {hasAction && (
          <button
            aria-label="action"
            className="relative w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-ink"
            onClick={actionHref ? () => navigate(actionHref) : onAction}
          >
            {actionIcon === '🔔' ? <Icon name="bell" size={20} /> : actionIcon}
            {showDot && <span className="absolute top-2 right-2.5 w-2 h-2 bg-amber rounded-full border-2 border-white" />}
          </button>
        )}
        {!back && user && (
          <Link to="/profile" aria-label="Profile" className="hidden md:flex w-10 h-10 rounded-full bg-amber text-white items-center justify-center font-medium">
            {initial}
          </Link>
        )}
      </div>
    </div>
  );
}

function isActiveItem(item, active) {
  if (item.href === '/admin') return active === '/admin' || active.startsWith('/admin/technician');
  if (item.href === '/home') return active === '/home' || active === '/';
  return item.match.some((m) => active === m || active.startsWith(m + '/') || (m !== '/' && active.startsWith(m)));
}

export function BottomNav({ active }) {
  const { user } = useAuth();
  const items = user?.role === 'TECHNICIAN' ? TECH_NAV_ITEMS : user?.role === 'ADMIN' ? ADMIN_NAV_ITEMS : NAV_ITEMS;
  return (
    <div className="sticky bottom-0 z-20 px-4 pb-4 pt-2 max-w-[480px] mx-auto w-full pointer-events-none md:fixed md:right-8 md:bottom-8 md:w-auto md:max-w-none md:p-0 md:mx-0">
      <nav className="pointer-events-auto bg-white rounded-full border border-line shadow-lg flex items-center justify-around gap-1 p-2">
        {items.map((item) => {
          const on = isActiveItem(item, active);
          return (
            <Link
              key={item.href}
              to={item.href}
              aria-label={item.label}
              className={`flex items-center justify-center gap-2 rounded-full h-11 text-[13px] font-medium transition-all ${
                on ? 'bg-brand text-white px-5' : 'text-ink px-3.5'
              }`}
            >
              <Icon name={item.icon} />
              {on && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/**
 * Standard page wrapper: sticky top bar + scrollable content + optional bottom nav.
 * `activePath` is the current location.pathname, used to highlight the right tab.
 */
export default function Shell({ title, back, showNav = true, activePath = '', actionIcon, onAction, actionHref, showDot, wide = false, children }) {
  return (
    <div className="max-w-[480px] md:max-w-none mx-auto min-h-screen bg-steel flex flex-col relative">
      <TopBar title={title} back={back} actionIcon={actionIcon} onAction={onAction} actionHref={actionHref} showDot={showDot} />
      <div className={`flex-1 w-full mx-auto px-4 md:px-8 pt-2 pb-6 md:pb-28 ${wide ? 'md:max-w-[1200px]' : 'md:max-w-[960px]'}`}>{children}</div>
      {showNav && <BottomNav active={activePath} />}
    </div>
  );
}
