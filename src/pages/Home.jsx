import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { iconForCategory } from '../lib/format.js';
import useUnread from '../lib/useUnread.js';
import Shell from '../components/Shell.jsx';
import { Ticket, SectionTitle, SkeletonCards, EmptyState } from '../components/ui.jsx';

const STEPS = [
  ['1', 'Describe the problem', 'Tell us what is broken and where you are.'],
  ['2', 'Compare quotes', 'Verified technicians send you their prices.'],
  ['3', 'Book and track', 'Accept a quote and follow the repair step by step.'],
];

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
    <Shell title="RepairHub" activePath={location.pathname} actionIcon="🔔" actionHref="/notifications" showDot={unread > 0}>
      <p className="text-ink-mute text-[13px] mb-0.5">Hi, {user?.fullName?.split(' ')[0]} 👋</p>
      <h2 className="font-display text-[20px] text-ink font-semibold mb-4">What needs fixing today?</h2>

      <Link to="/request-new" className="btn-primary mb-5 inline-flex">+ New repair request</Link>

      <SectionTitle>Categories</SectionTitle>
      {!categories && !catError && <SkeletonCards n={2} />}
      {catError && <EmptyState icon="⚠️" text={catError} />}
      {categories && (
        categories.length ? (
          <div className="grid grid-cols-2 gap-2">
            {categories.map((c) => (
              <Link key={c.id} to={`/request-new?categoryId=${c.id}`} className="category-chip flex items-center gap-2.5 p-3 border border-line rounded-[7px] bg-paper">
                <span className="w-[34px] h-[34px] rounded-md bg-steel flex items-center justify-center text-base flex-shrink-0">{iconForCategory(c.name)}</span>
                <span className="text-[13px] font-semibold text-ink">{c.name}</span>
              </Link>
            ))}
          </div>
        ) : <EmptyState icon="🗂️" text="No categories available yet" />
      )}

      <SectionTitle>How it works</SectionTitle>
      {STEPS.map(([n, title, text]) => (
        <Ticket key={n} noPerf className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-brand text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">{n}</span>
          <div>
            <div className="font-semibold text-ink text-sm">{title}</div>
            <div className="text-ink-mute text-[13px]">{text}</div>
          </div>
        </Ticket>
      ))}
    </Shell>
  );
}
