import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { CLAIM_STATUS, formatDate, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Ticket, TicketRow, Badge, Chip, SkeletonCards, EmptyState } from '../components/ui.jsx';

export default function AdminClaims() {
  const location = useLocation();
  const [queue, setQueue] = useState('escalated');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setList(null);
    setError('');
    api.get('/admin/claims', { queue, limit: 50 })
      .then(({ data }) => setList(data.items))
      .catch((e) => setError(e.message));
  }, [queue]);

  return (
    <Shell title="Claims" activePath={location.pathname}>
      <div className="flex gap-2 mb-3.5">
        <button type="button" onClick={() => setQueue('escalated')}><Chip selected={queue === 'escalated'}>Needs review</Chip></button>
        <button type="button" onClick={() => setQueue('all')}><Chip selected={queue === 'all'}>All claims</Chip></button>
      </div>

      {!list && !error && <SkeletonCards n={3} />}
      {error && <EmptyState icon="⚠️" text={error} />}
      {list && (
        list.length ? list.map((c) => (
          <Link key={c.id} to={`/claim/${c.id}`}>
            <Ticket>
              <TicketRow>
                <span className="font-mono text-ink-mute text-[11px]">{shortId(c.id)}</span>
                <Badge map={CLAIM_STATUS} value={c.status} />
              </TicketRow>
              <div className="font-semibold text-ink mt-1.5">{c.job?.deviceBrand} {c.job?.deviceModel}</div>
              <div className="text-ink-mute text-[13px] mt-0.5 line-clamp-2">{c.description}</div>
              <div className="text-ink-mute text-xs mt-1">{formatDate(c.createdAt)}</div>
            </Ticket>
          </Link>
        )) : <EmptyState icon="🛡️" text={queue === 'escalated' ? 'No claims need review' : 'No claims yet'} />
      )}
    </Shell>
  );
}
