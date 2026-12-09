import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { useToast } from '../lib/ToastContext.jsx';
import {
  JOB_STATUS, JOB_PIPELINE, CANCELLABLE_JOB, NEXT_STATUS, PAYMENT_METHODS,
  formatNaira, formatDate, formatDateTime, humanize, shortId,
} from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Field, Select, Textarea } from '../components/Field.jsx';
import { Ticket, TicketRow, Badge, SkeletonCards, EmptyState } from '../components/ui.jsx';
import ChangePanel from '../components/ChangePanel.jsx';
import ClaimPanel from '../components/ClaimPanel.jsx';
import SendBackPanel from '../components/SendBackPanel.jsx';
import PayPanel from '../components/PayPanel.jsx';
import ReviewPanel from '../components/ReviewPanel.jsx';
import PhotoPicker from '../components/PhotoPicker.jsx';

const photoUrl = (p) => (typeof p === 'string' ? p : p?.url || p?.secureUrl || null);

export default function JobDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { toast, toastError } = useToast();
  const isTech = user?.role === 'TECHNICIAN';

  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [notePhotos, setNotePhotos] = useState([]);
  const [completing, setCompleting] = useState(false);
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS[0].val);
  const [doneNote, setDoneNote] = useState('');

  const load = useCallback(() => {
    api.get(`/jobs/${id}`).then(({ data }) => setJob(data.job)).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Runs an action, shows a message, and reloads the job.
  async function run(fn, okMessage, after) {
    setBusy(true);
    try {
      await fn();
      toast(okMessage, 'success');
      if (after) after();
      load();
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(false);
    }
  }

  const moveTo = (status) => run(() => api.post(`/jobs/${id}/status`, { status }), `Marked as ${JOB_STATUS[status].label.toLowerCase()}`);

  function postNote(e) {
    e.preventDefault();
    run(() => api.post(`/jobs/${id}/updates`, { note: note.trim(), ...(notePhotos.length ? { mediaIds: notePhotos.map((p) => p.id) } : {}) }), 'Update posted', () => { setNote(''); setNotePhotos([]); });
  }

  function submitCancel(e) {
    e.preventDefault();
    if (!confirm('Cancel this job?')) return;
    run(() => api.post(`/jobs/${id}/cancel`, { reason: reason.trim() }), 'Job cancelled', () => { setCancelling(false); setReason(''); });
  }

  function submitComplete(e) {
    e.preventDefault();
    if (!confirm('Complete this job and record the payment?')) return;
    const body = { paymentMethod: payMethod };
    if (doneNote.trim()) body.note = doneNote.trim();
    run(() => api.post(`/jobs/${id}/complete`, body), 'Job completed', () => setCompleting(false));
  }

  const shellProps = { title: 'Job tracking', back: true, activePath: location.pathname };
  if (error) return <Shell {...shellProps}><EmptyState icon="⚠️" text={error} /></Shell>;
  if (!job) return <Shell {...shellProps}><SkeletonCards n={3} /></Shell>;

  const events = job.events || [];
  const reached = new Set(events.map((e) => e.toStatus));
  reached.add('BOOKED');
  // Where the job is on the main line. While a change awaits approval, show the stage it was in.
  const lastOnLine = [...events].reverse().map((e) => e.toStatus).find((s) => JOB_PIPELINE.includes(s)) || 'BOOKED';
  const current = JOB_PIPELINE.includes(job.status) ? job.status : lastOnLine;
  const currentIdx = JOB_PIPELINE.indexOf(current);
  // Parts ordered is optional: only show it if the job went through it.
  const stages = JOB_PIPELINE.filter((s) => s !== 'PARTS_ORDERED' || reached.has('PARTS_ORDERED'));
  const cancelled = job.status === 'CANCELLED';
  const completed = job.status === 'COMPLETED';
  const awaitingApproval = job.status === 'AWAITING_APPROVAL';
  const canCancel = CANCELLABLE_JOB.includes(job.status);
  const nextOptions = NEXT_STATUS[job.status] || [];
  const isOpen = !cancelled && !completed;
  const q = job.quote;
  const cp = job.counterpart;

  return (
    <Shell {...shellProps}>
      <Ticket>
        <TicketRow>
          <span className="font-mono text-ink-mute text-[11px]">{shortId(job.id)}</span>
          <Badge map={JOB_STATUS} value={job.status} />
        </TicketRow>
        <h2 className="font-display text-[17px] text-ink mt-2">{job.request?.deviceBrand} {job.request?.deviceModel}</h2>
        <TicketRow className="mt-2">
          <span className="font-mono font-bold text-ink">{formatNaira(job.total)}</span>
          <span className="text-ink-mute text-[13px]">Booked for {formatDateTime(job.scheduledAt)}</span>
        </TicketRow>
      </Ticket>

      <ChangePanel job={job} isTech={isTech} reload={load} />

      {cancelled && (
        <Ticket noPerf className="bg-alert-bg border-alert">
          <div className="text-alert font-semibold text-[13px]">This job was cancelled</div>
        </Ticket>
      )}

      {isTech && isOpen && job.request?.description && (
        <Ticket noPerf>
          <div className="font-semibold text-ink text-[13px] mb-1">The problem</div>
          <div className="text-ink-mute text-[13px]">{job.request.description}</div>
          {job.request.address && <div className="text-ink-mute text-xs mt-1.5">📍 {job.request.address}</div>}
        </Ticket>
      )}

      {isTech && isOpen && !awaitingApproval && (nextOptions.length > 0 || job.status === 'READY') && (
        <Ticket noPerf className="border-brand">
          <div className="font-semibold text-ink text-[13px] mb-2">Next step</div>
          <div className="flex gap-2 flex-wrap">
            {nextOptions.map((s) => (
              <button key={s} className="btn-primary btn-sm" disabled={busy} onClick={() => moveTo(s)}>
                Mark {JOB_STATUS[s].label.toLowerCase()}
              </button>
            ))}
            {job.status === 'READY' && !completing && (
              <button className="btn-amber btn-sm" onClick={() => setCompleting(true)}>Complete job and record payment</button>
            )}
          </div>
          {job.status === 'READY' && completing && (
            <form onSubmit={submitComplete} className="mt-3">
              <Field label={`How was the ${formatNaira(job.total)} paid?`}>
                <Select value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                  {PAYMENT_METHODS.map((m) => <option key={m.val} value={m.val}>{m.label}</option>)}
                </Select>
              </Field>
              <Field label={<>Note <span className="text-ink-mute font-normal">(optional)</span></>}>
                <Textarea maxLength={1000} value={doneNote} onChange={(e) => setDoneNote(e.target.value)} />
              </Field>
              <div className="flex gap-2">
                <button type="submit" className="btn-amber btn-sm" disabled={busy}>{busy ? 'Saving…' : 'Confirm completion'}</button>
                <button type="button" className="btn-outline btn-sm" onClick={() => setCompleting(false)}>Back</button>
              </div>
            </form>
          )}
        </Ticket>
      )}

      {!cancelled && (
        <>
          <div className="text-sm font-semibold text-ink mt-5 mb-3">Progress</div>
          <div className="relative pl-7">
            <div className="absolute left-[9px] top-1 bottom-1 w-0.5 bg-line" />
            {stages.map((stage) => {
              const i = JOB_PIPELINE.indexOf(stage);
              const done = currentIdx > i || (currentIdx === i && stage === 'COMPLETED');
              const active = currentIdx === i && stage !== 'COMPLETED';
              const last = [...events].reverse().find((e) => e.toStatus === stage);
              return (
                <div key={stage} className="relative pb-5 last:pb-0">
                  <div className={`absolute -left-7 top-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[11px]
                    ${done ? 'bg-brand border-brand text-white' : active ? 'border-amber shadow-[0_0_0_3px_#EFD9B9] bg-paper' : 'border-line bg-paper'}`}>
                    {done ? '✓' : ''}
                  </div>
                  <div className={`font-semibold text-[13px] ${active ? 'text-amber' : 'text-ink'}`}>{JOB_STATUS[stage].label}</div>
                  {last && <div className="text-ink-mute text-xs mt-0.5">{formatDateTime(last.createdAt)}{last.note ? `: ${last.note}` : ''}</div>}
                </div>
              );
            })}
          </div>
        </>
      )}

      {cp && (
        <Ticket noPerf className="flex items-center justify-between mt-5">
          <div>
            <div className="text-ink-mute text-xs">{isTech ? 'Customer' : 'Technician'}</div>
            <div className="font-semibold text-ink text-sm">{cp.fullName}</div>
            {cp.workshopAddress && <div className="text-ink-mute text-xs mt-0.5">{cp.workshopAddress}</div>}
          </div>
          {cp.phone && <a href={`tel:${cp.phone}`} className="btn-outline btn-sm">📞 Call</a>}
        </Ticket>
      )}

      {q && (
        <Ticket noPerf className="mt-3">
          <div className="font-semibold text-ink text-[13px] mb-1">Price breakdown</div>
          <TicketRow><span className="text-ink-mute text-[13px]">Diagnosis fee</span><span className="font-mono text-[13px]">{formatNaira(q.diagnosisFee)}</span></TicketRow>
          <TicketRow className="mt-1"><span className="text-ink-mute text-[13px]">Labour</span><span className="font-mono text-[13px]">{formatNaira(q.labour)}</span></TicketRow>
          {q.lines?.map((l, i) => (
            <TicketRow key={i} className="mt-1">
              <span className="text-ink-mute text-[13px]">{l.name} ({humanize(l.grade)})</span>
              <span className="font-mono text-[13px]">{formatNaira(l.cost)}</span>
            </TicketRow>
          ))}
          <div className="border-t border-line my-2" />
          <TicketRow><span className="font-semibold text-[13px]">Total</span><span className="font-mono font-bold text-[13px]">{formatNaira(job.total)}</span></TicketRow>
          <div className="text-ink-mute text-xs mt-1.5">{q.warrantyDays} day warranty</div>
        </Ticket>
      )}

      {job.payment && (
        <Ticket noPerf className="mt-3">
          <div className="font-semibold text-ink text-[13px] mb-1">Payment recorded</div>
          <TicketRow><span className="text-ink-mute text-[13px]">{humanize(job.payment.method)}</span><span className="font-mono text-[13px]">{formatNaira(job.payment.amount)}</span></TicketRow>
          <div className="text-ink-mute text-xs mt-1">{formatDateTime(job.payment.recordedAt)}</div>
        </Ticket>
      )}

      {completed && job.warrantyEndsAt && (
        <Ticket noPerf className="mt-3">
          <div className="font-semibold text-ink text-[13px]">🛡️ Warranty</div>
          <div className="text-ink-mute text-[13px] mt-0.5">Covered until {formatDate(job.warrantyEndsAt)}</div>
        </Ticket>
      )}

      {!isTech && <PayPanel job={job} reload={load} />}
      {!isTech && <SendBackPanel job={job} reload={load} />}
      {completed && <ReviewPanel job={job} isTech={isTech} />}
      {!isTech && completed && <ClaimPanel job={job} />}

      {isTech && isOpen && (
        <form onSubmit={postNote} className="mt-5">
          <Field label="Post an update to the customer" hint="For example: screen replaced, testing the battery.">
            <Textarea required maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <PhotoPicker photos={notePhotos} onChange={setNotePhotos} label="Photos" />
          <button type="submit" className="btn-outline btn-sm" disabled={busy || !note.trim()}>Post update</button>
        </form>
      )}

      {events.some((e) => e.note || e.photos?.length) && (
        <>
          <div className="text-sm font-semibold text-ink mt-5 mb-2">{isTech ? 'Job history' : 'Updates from your technician'}</div>
          {[...events].reverse().filter((e) => e.note || e.photos?.length).map((e) => (
            <Ticket key={e.id} noPerf>
              <div className="text-ink text-[13px]">{e.note}</div>
              {e.photos?.length > 0 && (
                <div className="grid grid-cols-3 gap-1.5 mt-2">
                  {e.photos.map(photoUrl).filter(Boolean).map((u) => <img key={u} src={u} alt="" className="w-full aspect-square object-cover rounded-md" />)}
                </div>
              )}
              <div className="text-ink-mute text-xs mt-1">{formatDateTime(e.createdAt)}</div>
            </Ticket>
          ))}
        </>
      )}

      {canCancel && !cancelling && (
        <button className="btn-outline border-alert text-alert mt-5" onClick={() => setCancelling(true)}>Cancel job</button>
      )}
      {canCancel && cancelling && (
        <form onSubmit={submitCancel} className="mt-5">
          <Field label="Why are you cancelling?" hint="Required. The diagnosis fee may still be owed if the device has already been diagnosed.">
            <Textarea required maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            <button type="submit" className="btn-outline border-alert text-alert btn-sm" disabled={busy || !reason.trim()}>{busy ? 'Cancelling…' : 'Cancel this job'}</button>
            <button type="button" className="btn-outline btn-sm" onClick={() => setCancelling(false)}>Keep job</button>
          </div>
        </form>
      )}
    </Shell>
  );
}
