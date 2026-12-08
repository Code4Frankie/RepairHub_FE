import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { JOB_STATUS, formatDate, formatNaira, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Ticket, TicketRow, Badge, Chip, SkeletonCards, EmptyState } from '../components/ui.jsx';

export default function Jobs() {
  const location = useLocation();
  const { user } = useAuth();
  const isTech = user?.role === 'TECHNICIAN';
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/jobs', { limit: 50 }).then(({ data }) => setList(data.items)).catch((e) => setError(e.message));
  }, []);

  return (
    <Shell title="My jobs" activePath={location.pathname}>
      <div className="flex gap-2 flex-wrap mb-3.5">
        {isTech ? <Link to="/tech"><Chip>📥 Inbox</Chip></Link> : <Link to="/requests"><Chip>📋 Repair requests</Chip></Link>}
        <Link to="/jobs"><Chip selected>🧾 Jobs</Chip></Link>
        <Link to="/claims"><Chip>🛡️ Claims</Chip></Link>
      </div>

      {!list && !error && <SkeletonCards n={3} />}
      {error && <EmptyState icon="⚠️" text={error} />}
      {list && (
        list.length ? list.map((j) => (
          <Link key={j.id} to={`/job/${j.id}`}>
            <Ticket>
              <TicketRow>
                <span className="font-mono text-ink-mute text-[11px]">{shortId(j.id)}</span>
                <Badge map={JOB_STATUS} value={j.status} />
              </TicketRow>
              <div className="font-semibold text-ink mt-1.5">{j.request?.deviceBrand} {j.request?.deviceModel}</div>
              <TicketRow className="mt-1">
                <span className="text-ink-mute font-mono text-[13px]">{formatNaira(j.total)}</span>
                <span className="text-ink-mute text-[13px]">{j.counterpart?.fullName}</span>
              </TicketRow>
              <div className="text-ink-mute text-xs mt-0.5">{formatDate(j.createdAt)}</div>
            </Ticket>
          </Link>
        )) : (
          <EmptyState icon="🧾" text={isTech ? 'No jobs yet. Jobs appear when a customer accepts your quote.' : 'No jobs yet. Accept a quote to book one.'} action={
            isTech ? null : <Link to="/request-new" className="btn-primary btn-sm inline-flex">+ New request</Link>
          } />
        )
      )}
    </Shell>
  );
}
