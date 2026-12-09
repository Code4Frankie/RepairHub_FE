import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import Stars from './Stars.jsx';

// Average rating for a technician, e.g. "★★★★☆ 4.5 (12)". Renders nothing when there is no id,
// no reviews yet, or reviews are not enabled.
export default function TechRating({ technicianId }) {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    if (!technicianId) return;
    api.get('/reviews', { technicianId, limit: 1 })
      .then(({ data }) => setSummary(data.summary))
      .catch(() => setSummary(null));
  }, [technicianId]);

  if (!summary || !summary.count) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-mute">
      <Stars value={summary.average} size={13} />
      {summary.average.toFixed(1)} ({summary.count})
    </span>
  );
}
