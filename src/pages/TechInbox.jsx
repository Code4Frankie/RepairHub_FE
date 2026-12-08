import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import useUnread from '../lib/useUnread.js';
import { REQUEST_STATUS, formatDateTime, humanize, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Ticket, TicketRow, Badge, Chip, SkeletonCards, EmptyState } from '../components/ui.jsx';

export default function TechInbox() {
  const location = useLocation();
  const { user } = useAuth();
  const unread = useUnread();
  const [list, setList] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/technicians/requests', { limit: 50 })
      .then(({ data }) => setList(data.items))
      .catch((e) => setError(e));
  }, []);

  const notVerified = error?.code === 'NOT_VERIFIED';

  return (
    <Shell title="Request inbox" activePath={location.pathname} actionIcon="🔔" actionHref="/notifications" showDot={unread > 0}>
      <p className="text-ink-mute text-[13px] mb-3.5">
        Hi, {user?.fullName?.split(' ')[0]}. These open requests match your categories and areas.
      </p>
      <div className="flex gap-2 flex-wrap mb-3.5">
        <Chip selected>📥 Inbox</Chip>
        <Link to="/jobs"><Chip>🧾 My jobs</Chip></Link>
      </div>

      {!list && !error && <SkeletonCards n={3} />}
      {notVerified && (
        <EmptyState icon="⏳" text="Your account is waiting for approval. You can quote on requests once an admin has verified you." action={
          <Link to="/tech/profile" className="btn-primary btn-sm inline-flex">View my business profile</Link>
        } />
      )}
      {error && !notVerified && <EmptyState icon="⚠️" text={error.message} />}
      {list && (
        list.length ? list.map((r) => (
          <Link key={r.id} to={`/tech/request/${r.id}`}>
            <Ticket>
              <TicketRow>
                <span className="font-mono text-ink-mute text-[11px]">{shortId(r.id)}</span>
                {r.hasQuoted ? <span className="badge-success">Quoted</span> : <Badge map={REQUEST_STATUS} value={r.status} />}
              </TicketRow>
              <div className="font-semibold text-ink mt-1.5">{r.deviceBrand} {r.deviceModel}</div>
              <div className="text-ink-mute text-[13px] mt-0.5 line-clamp-2">{r.description}</div>
              <div className="text-ink-mute text-xs mt-1">
                {humanize(r.serviceMode)} · quotes close {formatDateTime(r.quoteDeadline)}
              </div>
            </Ticket>
          </Link>
        )) : <EmptyState icon="📭" text="No open requests match you right now. Check back soon." />
      )}
    </Shell>
  );
}
