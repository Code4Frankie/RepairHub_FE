import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { notificationLink, notificationText, timeAgo } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Ticket, SkeletonCards, EmptyState } from '../components/ui.jsx';

const ICONS = {
  JOB_STATUS_CHANGED: '🔧', JOB_UPDATE: '💬', JOB_COMPLETED: '✅', JOB_SENT_BACK: '↩️',
  CHANGE_REQUESTED: '💲', CHANGE_DECIDED: '💲', CLAIM_RAISED: '🛡️', CLAIM_RESPONDED: '🛡️', CLAIM_RESOLVED: '🛡️',
};

export default function Notifications() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toastError } = useToast();
  const [list, setList] = useState(null);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get('/notifications', { limit: 50 })
      .then(({ data }) => { setList(data.items); setUnread(data.unreadCount || 0); })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function open(n) {
    if (!n.readAt) {
      try {
        await api.post(`/notifications/${n.id}/read`);
        setList((l) => l.map((x) => (x.id === n.id ? { ...x, readAt: new Date().toISOString() } : x)));
        setUnread((c) => Math.max(0, c - 1));
      } catch (err) { toastError(err); }
    }
    const link = notificationLink(n);
    if (link) navigate(link);
  }

  async function readAll() {
    try {
      await api.post('/notifications/read-all');
      setList((l) => l.map((x) => ({ ...x, readAt: x.readAt || new Date().toISOString() })));
      setUnread(0);
    } catch (err) { toastError(err); }
  }

  return (
    <Shell title="Notifications" back activePath={location.pathname}
      actionIcon={unread > 0 ? '✓' : undefined} onAction={unread > 0 ? readAll : undefined}>
      {unread > 0 && <p className="text-ink-mute text-[13px] mb-3">{unread} unread. Tap ✓ above to mark all as read.</p>}
      {!list && !error && <SkeletonCards n={4} />}
      {error && <EmptyState icon="⚠️" text={error} />}
      {list && (
        list.length ? list.map((n) => (
          <Ticket key={n.id} noPerf className={`cursor-pointer ${!n.readAt ? 'border-brand' : ''}`} onClick={() => open(n)}>
            <div className="flex gap-2.5">
              <span className="text-lg flex-shrink-0">{ICONS[n.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <div className={`text-[13px] ${!n.readAt ? 'font-semibold text-ink' : 'text-ink-mute'}`}>{notificationText(n)}</div>
                <div className="text-ink-mute text-xs mt-1">{timeAgo(n.createdAt)}</div>
              </div>
              {!n.readAt && <span className="w-2 h-2 rounded-full bg-brand mt-1.5 flex-shrink-0" />}
            </div>
          </Ticket>
        )) : <EmptyState icon="🔔" text="No notifications yet" />
      )}
    </Shell>
  );
}
