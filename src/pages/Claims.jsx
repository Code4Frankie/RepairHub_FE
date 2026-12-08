import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { CLAIM_STATUS, formatDate, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Ticket, TicketRow, Badge, SkeletonCards, EmptyState } from '../components/ui.jsx';

export default function Claims() {
  const location = useLocation();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/claims', { limit: 50 }).then(({ data }) => setList(data.items)).catch((e) => setError(e.message));
  }, []);

  return (
    <Shell title="Warranty claims" back activePath={location.pathname}>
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
              <div className="text-ink-mute text-xs mt-1">
                {formatDate(c.createdAt)}{c.escalated && c.status !== 'RESOLVED' ? ' · With admin review' : ''}
              </div>
            </Ticket>
          </Link>
        )) : <EmptyState icon="🛡️" text="No warranty claims" />
      )}
    </Shell>
  );
}
