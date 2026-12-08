import { useEffect, useState } from 'react';
import { api } from './api.js';

// Number of unread notifications, for the bell. Fails quietly (the bell just shows no dot).
export default function useUnread() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    api.get('/notifications', { unread: 'true', limit: 1 })
      .then(({ data }) => { if (alive) setCount(data.unreadCount || 0); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return count;
}
