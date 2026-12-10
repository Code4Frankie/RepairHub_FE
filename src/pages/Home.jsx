import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { iconForCategory } from '../lib/format.js';
import useUnread from '../lib/useUnread.js';
import Shell from '../components/Shell.jsx';
import { Ticket, SectionTitle, SkeletonCards, EmptyState } from '../components/ui.jsx';


export default function Home() {
  const { user } = useAuth();
  const unread = useUnread();
  const location = useLocation();
  const [categories, setCategories] = useState(null);
  const [catError, setCatError] = useState('');

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.items)).catch((e) => setCatError(e.message));
  }, []);

  return (
    <Shell title="RepairHub" wide activePath={location.pathname} actionIcon="🔔" actionHref="/notifications" showDot={unread > 0}>
      <h2 className="text-[24px] md:text-[40px] text-ink font-bold mt-2 md:mt-6">Hello, {user?.fullName?.split(' ')[0]}. 👋</h2>
      <p className="text-ink-soft text-[14px] md:text-[16px] mb-5 md:mb-8">Get your repair sorted without the guesswork.</p>

      <Link to="/request-new" className="btn-primary mb-6 inline-flex">+ New repair request</Link>

      <SectionTitle>Device categories</SectionTitle>
      {!categories && !catError && <SkeletonCards n={2} />}
      {catError && <EmptyState icon="⚠️" text={catError} />}
      {categories && (
        categories.length ? (
          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-x-2.5 md:gap-x-4 gap-y-4 md:mb-4">
            {categories.map((c) => (
              <Link key={c.id} to={`/request-new?categoryId=${c.id}`} className="category-chip flex flex-col items-center gap-1.5 text-center">
                <span className="w-full aspect-square rounded-2xl bg-white border border-line flex items-center justify-center text-2xl shadow-sm">{iconForCategory(c.name)}</span>
                <span className="text-[12px] text-ink leading-tight">{c.name}</span>
              </Link>
            ))}
          </div>
        ) : <EmptyState icon="🗂️" text="No categories available yet" />
      )}

      <SectionTitle>Your repairs</SectionTitle>
      <div className="md:grid md:grid-cols-3 md:gap-x-4">
      {[
        ['/requests', '📋', 'Repair requests', 'Your existing requests and their current repair statuses.'],
        ['/jobs', '🔧', 'My jobs', 'Track booked repairs from diagnosis to ready.'],
        ['/claims', '🛡️', 'Warranty claims', 'Raise or follow a claim on a finished repair.'],
      ].map(([to, icon, title, text]) => (
        <Link key={to} to={to}>
          <Ticket noPerf className="flex items-center gap-3">
            <span className="text-xl w-8 text-center">{icon}</span>
            <div className="flex-1">
              <div className="font-medium text-ink text-[15px]">{title}</div>
              <div className="text-ink-mute text-[13px]">{text}</div>
            </div>
            <span className="text-brand text-lg">›</span>
          </Ticket>
        </Link>
      ))}
      </div>
    </Shell>
  );
}
