import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { REQUEST_STATUS, formatDate, formatDateTime, formatNaira, humanize, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import TechRating from '../components/TechRating.jsx';
import { Field, Input } from '../components/Field.jsx';
import { Ticket, TicketRow, Badge, SectionTitle, SkeletonCards, EmptyState } from '../components/ui.jsx';

// The quote comes from the API as { id, diagnosisFee, labour, estimatedHours, warrantyDays, total, status, lines, ... }.
// The technician's name is shown if the API includes it (technician.fullName / technicianName).
const quoterName = (q) => q.technician?.fullName || q.technicianName || 'Technician';

export default function RequestDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast, toastError } = useToast();

  const [request, setRequest] = useState(null);
  const [error, setError] = useState('');
  const [quotes, setQuotes] = useState(null);
  const [quotesError, setQuotesError] = useState('');
  const [jobId, setJobId] = useState(null);
  const [acceptingId, setAcceptingId] = useState(null); // quote whose booking form is open
  const [scheduledAt, setScheduledAt] = useState('');
  const [busy, setBusy] = useState(false);

  const loadRequest = useCallback(() => {
    api.get(`/requests/${id}`).then(({ data }) => setRequest(data.request)).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => { loadRequest(); }, [loadRequest]);

  const canCompare = request && ['OPEN', 'QUOTED'].includes(request.status);

  const loadQuotes = useCallback(() => {
    setQuotesError('');
    api.get(`/requests/${id}/quotes`)
      .then(({ data }) => setQuotes(data.items))
      .catch((e) => setQuotesError(e.message));
  }, [id]);

  useEffect(() => { if (canCompare) loadQuotes(); }, [canCompare, loadQuotes]);

  // A closed request that became a job: find the job so we can link to it.
  useEffect(() => {
    if (!request || request.status !== 'CLOSED') return;
    api.get('/jobs', { limit: 100 })
      .then(({ data }) => {
        const job = data.items.find((j) => j.requestId === request.id);
        if (job) setJobId(job.id);
      })
      .catch(() => {});
  }, [request]);

  async function cancelRequest() {
    if (!confirm('Cancel this repair request?')) return;
    try {
      await api.post(`/requests/${id}/cancel`);
      toast('Request cancelled', 'success');
      loadRequest();
    } catch (err) { toastError(err); }
  }

  async function rejectAll() {
    if (!confirm('Reject all quotes? Technicians will be told, and the request will close.')) return;
    try {
      await api.post(`/requests/${id}/reject-quotes`);
      toast('Quotes rejected', 'success');
      loadRequest();
    } catch (err) { toastError(err); }
  }

  async function acceptQuote(e, quoteId) {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post(`/quotes/${quoteId}/accept`, {
        scheduledAt: new Date(scheduledAt).toISOString(),
      });
      toast('Quote accepted. Your job is booked.', 'success');
      navigate(`/job/${data.job.id}`);
    } catch (err) {
      toastError(err);
      setBusy(false);
    }
  }

  return (
    <Shell title="Repair request" back wide activePath={location.pathname}>
      {error && <EmptyState icon="⚠️" text={error} />}
      {!request && !error && <SkeletonCards n={3} />}

      {request && (
        <>
          <Ticket>
            <TicketRow>
              <span className="font-mono text-ink-mute text-[11px]">{shortId(request.id)}</span>
              <Badge map={REQUEST_STATUS} value={request.status} />
            </TicketRow>
            <h2 className="font-display text-[17px] text-ink mt-2">{request.deviceBrand} {request.deviceModel}</h2>
            <div className="border-t border-line my-3.5" />
            <div className="text-ink-mute text-[13px]">{request.description}</div>
            <div className="border-t border-line my-3.5" />
            <TicketRow><span className="text-ink-mute text-[13px]">Handover</span><span className="text-[13px]">{humanize(request.serviceMode)}</span></TicketRow>
            <TicketRow className="mt-1.5"><span className="text-ink-mute text-[13px]">Submitted</span><span className="text-[13px]">{formatDate(request.createdAt)}</span></TicketRow>
            {canCompare && request.quoteDeadline && (
              <TicketRow className="mt-1.5"><span className="text-ink-mute text-[13px]">Quotes close</span><span className="text-[13px]">{formatDateTime(request.quoteDeadline)}</span></TicketRow>
            )}
            {request.status === 'CLOSED' && request.closedReason && (
              <TicketRow className="mt-1.5"><span className="text-ink-mute text-[13px]">Closed because</span><span className="text-[13px]">{humanize(request.closedReason)}</span></TicketRow>
            )}
          </Ticket>

          {request.status === 'OPEN' && (
            <button className="btn-outline" onClick={cancelRequest}>Cancel request</button>
          )}

          {request.status === 'CLOSED' && jobId && (
            <Link to={`/job/${jobId}`} className="btn-primary inline-flex">View job &amp; tracking →</Link>
          )}

          {canCompare && (
            <>
              <SectionTitle>Quotes</SectionTitle>
              {!quotes && !quotesError && <SkeletonCards n={2} />}
              {quotesError && <EmptyState icon="⚠️" text={quotesError} />}
              {quotes && (
                quotes.length ? <div className="md:grid md:grid-cols-2 xl:grid-cols-3 md:gap-x-4 md:items-start">{quotes.map((q) => (
                  <Ticket key={q.id}>
                    <TicketRow>
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="text-ink text-[15px] font-medium truncate">{quoterName(q)}</span>
                        <span className="text-[11px] font-medium text-brand-dark bg-brand-tint border border-brand rounded-full px-2 py-0.5 flex-shrink-0">Verified</span>
                      </span>
                      <span className="font-bold text-ink text-lg">{formatNaira(q.total)}</span>
                    </TicketRow>
                    <div className="mt-0.5"><TechRating technicianId={q.technicianId || q.technician?.id} /></div>
                    <div className="text-ink-mute text-[13px] mt-1.5">
                      Diagnosis {formatNaira(q.diagnosisFee)} · Labour {formatNaira(q.labour)}
                    </div>
                    <div className="text-ink-mute text-[13px] mt-0.5">
                      {q.estimatedHours ? `About ${q.estimatedHours} hour${q.estimatedHours === 1 ? '' : 's'}` : 'Time not given'} · {q.warrantyDays} day warranty
                    </div>
                    {q.lines?.length > 0 && (
                      <div className="mt-2 border-t border-line pt-2">
                        {q.lines.map((l, i) => (
                          <TicketRow key={i} className="mt-0.5">
                            <span className="text-[13px]">{l.name} <span className="text-ink-mute">({humanize(l.grade)})</span></span>
                            <span className="font-mono text-[13px]">{formatNaira(l.cost)}</span>
                          </TicketRow>
                        ))}
                      </div>
                    )}

                    {acceptingId === q.id ? (
                      <form onSubmit={(e) => acceptQuote(e, q.id)} className="mt-3">
                        <Field label="When will you bring the device?" htmlFor={`when-${q.id}`}>
                          <Input id={`when-${q.id}`} type="datetime-local" required value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
                        </Field>
                        <div className="flex gap-2">
                          <button type="submit" className="btn-amber btn-sm" disabled={busy}>{busy ? 'Booking…' : 'Confirm booking'}</button>
                          <button type="button" className="btn-outline btn-sm" onClick={() => setAcceptingId(null)}>Back</button>
                        </div>
                      </form>
                    ) : (
                      <button className="btn-amber btn-sm mt-2.5" onClick={() => { setAcceptingId(q.id); setScheduledAt(''); }}>
                        Accept this quote
                      </button>
                    )}
                  </Ticket>
                ))}</div> : <EmptyState icon="📭" text="No quotes yet. Technicians will respond soon." />
              )}

              {request.status === 'QUOTED' && quotes?.length > 0 && (
                <button className="btn-outline mt-1" onClick={rejectAll}>Reject all quotes</button>
              )}
            </>
          )}
        </>
      )}
    </Shell>
  );
}
