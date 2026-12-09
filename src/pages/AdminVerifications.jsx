import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { formatDate, humanize } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Ticket, TicketRow, Chip, SkeletonCards, EmptyState } from '../components/ui.jsx';

const TABS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export default function AdminVerifications() {
  const location = useLocation();
  const [status, setStatus] = useState('PENDING');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setList(null);
    setError('');
    api.get('/admin/verifications', { status, limit: 50 })
      .then(({ data }) => setList(data.items))
      .catch((e) => setError(e.message));
  }, [status]);

  return (
    <Shell title="Technician approvals" activePath={location.pathname}>
      <div className="flex gap-2 flex-wrap mb-3.5">
        {TABS.map((t) => (
          <button key={t.value} type="button" onClick={() => setStatus(t.value)}>
            <Chip selected={status === t.value}>{t.label}</Chip>
          </button>
        ))}
      </div>

      {!list && !error && <SkeletonCards n={3} />}
      {error && <EmptyState icon="⚠️" text={error} />}
      {list && (
        list.length ? list.map((t) => (
          <Link key={t.technicianId} to={`/admin/technician/${t.technicianId}?status=${status}`}>
            <Ticket>
              <TicketRow>
                <span className="font-semibold text-ink">{t.name}</span>
                <span className="text-ink-mute text-xs">{formatDate(t.submittedAt)}</span>
              </TicketRow>
              <div className="text-ink-mute text-[13px] mt-1">{t.workshopAddress}</div>
              <div className="text-ink-mute text-xs mt-1">
                Documents: {(t.documents || []).map(humanize).join(', ')}
              </div>
            </Ticket>
          </Link>
        )) : (
          <EmptyState
            icon="✅"
            text={status === 'PENDING'
              ? 'Nobody is waiting for approval. A technician appears here once both verification documents are uploaded.'
              : `No ${status.toLowerCase()} technicians`}
          />
        )
      )}
    </Shell>
  );
}
