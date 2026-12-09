import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { JOB_STATUS, formatDate, formatNaira, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Select } from '../components/Field.jsx';
import { Ticket, TicketRow, Badge, SkeletonCards, EmptyState } from '../components/ui.jsx';

export default function AdminJobs() {
  const location = useLocation();
  const [status, setStatus] = useState('');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setList(null);
    setError('');
    api.get('/admin/jobs', { status: status || undefined, limit: 50 })
      .then(({ data }) => setList(data.items))
      .catch((e) => setError(e.message));
  }, [status]);

  return (
    <Shell title="All jobs" activePath={location.pathname}>
      <div className="mb-3.5">
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {Object.entries(JOB_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </Select>
      </div>

      {!list && !error && <SkeletonCards n={3} />}
      {error && <EmptyState icon="⚠️" text={error} />}
      {list && (
        list.length ? list.map((j) => (
          <Link key={j.id} to={`/admin/job/${j.id}`}>
            <Ticket>
              <TicketRow>
                <span className="font-mono text-ink-mute text-[11px]">{shortId(j.id)}</span>
                <Badge map={JOB_STATUS} value={j.status} />
              </TicketRow>
              <div className="font-semibold text-ink mt-1.5">{j.request?.deviceBrand} {j.request?.deviceModel}</div>
              <div className="text-ink-mute text-[13px] mt-0.5">{j.customer?.fullName} → {j.technician?.fullName}</div>
              <TicketRow className="mt-1">
                <span className="text-ink-mute font-mono text-[13px]">{formatNaira(j.total)}</span>
                <span className="text-ink-mute text-xs">{formatDate(j.createdAt)}</span>
              </TicketRow>
            </Ticket>
          </Link>
        )) : <EmptyState icon="🧾" text="No jobs found" />
      )}
    </Shell>
  );
}
