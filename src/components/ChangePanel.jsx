import React, { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { formatNaira, formatDateTime, humanize } from '../lib/format.js';
import { Field, Input, Select, Textarea } from './Field.jsx';
import { Ticket, TicketRow } from './ui.jsx';

// A technician can propose a change from these stages (backend rule).
const CAN_PROPOSE_FROM = ['DIAGNOSED', 'PARTS_ORDERED', 'REPAIRING'];
const GRADES = [
  { val: 'ORIGINAL', label: 'Original' },
  { val: 'COMPATIBLE', label: 'Compatible' },
  { val: 'USED', label: 'Used' },
];
const toInt = (v) => (v === '' || v == null ? NaN : Number(v));

// Change requests on a job.
//   Customer: sees a pending proposal and approves or rejects it.
//   Technician: can propose a new total, and sees the customer's answer.
export default function ChangePanel({ job, isTech, reload }) {
  const { toast, toastError } = useToast();
  const [changes, setChanges] = useState(null);
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [proposing, setProposing] = useState(false);
  const [form, setForm] = useState({ reason: '', newTotal: '', originalScopePossible: false });
  const [lines, setLines] = useState([]);
  const [formError, setFormError] = useState('');

  const load = useCallback(() => {
    api.get(`/jobs/${job.id}/changes`).then(({ data }) => setChanges(data.items)).catch(() => setChanges([]));
  }, [job.id]);

  useEffect(() => { load(); }, [load, job.status]);

  const pending = (changes || []).find((c) => c.status === 'PENDING');
  const decided = (changes || []).filter((c) => c.status !== 'PENDING');
  const awaiting = job.status === 'AWAITING_APPROVAL';

  async function decide(body, message) {
    setBusy(true);
    try {
      await api.post(`/jobs/${job.id}/changes/${pending.id}/decision`, body);
      toast(message, 'success');
      setRejecting(false);
      load();
      reload();
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(false);
    }
  }

  async function propose(e) {
    e.preventDefault();
    setFormError('');
    const newTotal = toInt(form.newTotal);
    if (!Number.isInteger(newTotal) || newTotal < 0) { setFormError('Enter the new total as a whole number, for example 45000.'); return; }
    const body = {
      reason: form.reason.trim(),
      newTotal,
      originalScopePossible: form.originalScopePossible,
      lines: lines.filter((l) => l.name.trim()).map((l) => ({ name: l.name.trim(), grade: l.grade, cost: toInt(l.cost) || 0 })),
    };
    setBusy(true);
    try {
      await api.post(`/jobs/${job.id}/changes`, body);
      toast('Change sent to the customer', 'success');
      setProposing(false);
      setForm({ reason: '', newTotal: '', originalScopePossible: false });
      setLines([]);
      load();
      reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not send the change');
    } finally {
      setBusy(false);
    }
  }

  const setLine = (i, k, v) => setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, [k]: v } : l)));

  return (
    <>
      {/* A proposal waiting for the customer */}
      {awaiting && pending && (
        <Ticket noPerf className="bg-alert-bg border-alert">
          <div className="text-alert font-semibold text-[13px]">
            {isTech ? 'Waiting for the customer to decide on your change' : 'Your technician proposes a change'}
          </div>
          <TicketRow className="mt-2">
            <span className="text-ink-mute text-[13px]">New total</span>
            <span className="font-mono font-bold">{formatNaira(pending.newTotal)}</span>
          </TicketRow>
          <TicketRow className="mt-0.5">
            <span className="text-ink-mute text-[13px]">Current total</span>
            <span className="font-mono text-[13px]">{formatNaira(job.total)}</span>
          </TicketRow>
          <div className="text-ink text-[13px] mt-2">{pending.reason}</div>
          {pending.lines?.length > 0 && (
            <div className="mt-2 border-t border-line pt-2">
              {pending.lines.map((l, i) => (
                <TicketRow key={i} className="mt-0.5">
                  <span className="text-[13px]">{l.name} <span className="text-ink-mute">({humanize(l.grade)})</span></span>
                  <span className="font-mono text-[13px]">{formatNaira(l.cost)}</span>
                </TicketRow>
              ))}
            </div>
          )}

          {!isTech && !rejecting && (
            <div className="flex gap-2 mt-3">
              <button className="btn-primary btn-sm" disabled={busy} onClick={() => decide({ decision: 'APPROVE' }, 'Change approved. The repair continues.')}>
                Approve new total
              </button>
              <button className="btn-outline btn-sm" disabled={busy} onClick={() => setRejecting(true)}>Reject</button>
            </div>
          )}

          {!isTech && rejecting && (
            <div className="mt-3">
              <div className="text-ink text-[13px] font-semibold mb-2">What would you like to do?</div>
              <div className="flex flex-col gap-2">
                {pending.originalScopePossible && (
                  <button className="btn-outline btn-sm" disabled={busy}
                    onClick={() => decide({ decision: 'REJECT', action: 'CONTINUE_ORIGINAL' }, 'Change rejected. The original repair continues.')}>
                    Continue with the original repair
                  </button>
                )}
                <button className="btn-outline border-alert text-alert btn-sm" disabled={busy}
                  onClick={() => { if (confirm('Cancel the job? The diagnosis fee will still be owed.')) decide({ decision: 'REJECT', action: 'CANCEL' }, 'Job cancelled'); }}>
                  Cancel the job (diagnosis fee still owed)
                </button>
                <button className="btn-outline btn-sm" onClick={() => setRejecting(false)}>Back</button>
              </div>
              {!pending.originalScopePossible && (
                <div className="text-ink-mute text-xs mt-2">The technician said the original repair is not possible, so continuing with it is not offered.</div>
              )}
            </div>
          )}
        </Ticket>
      )}

      {/* The technician proposes a change */}
      {isTech && !awaiting && CAN_PROPOSE_FROM.includes(job.status) && (
        proposing ? (
          <form onSubmit={propose} className="mt-3">
            <Ticket noPerf>
              <div className="font-semibold text-ink text-[13px] mb-2">Propose a change to the price</div>
              <Field label="Why is it changing?" hint="The customer will read this.">
                <Textarea required minLength={3} maxLength={1000} value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} />
              </Field>
              <Field label="New total (₦)" hint={`The current total is ${formatNaira(job.total)}.`}>
                <Input inputMode="numeric" required placeholder="45000" value={form.newTotal} onChange={(e) => setForm((f) => ({ ...f, newTotal: e.target.value }))} />
              </Field>
              <label className="flex items-start gap-2 text-[13px] text-ink mb-3.5">
                <input type="checkbox" checked={form.originalScopePossible} onChange={(e) => setForm((f) => ({ ...f, originalScopePossible: e.target.checked }))} className="mt-0.5" />
                <span>The customer can still choose to continue with the original repair at the original price.</span>
              </label>

              <div className="text-sm font-semibold text-ink mb-2">Parts <span className="text-ink-mute font-normal">(optional)</span></div>
              {lines.map((l, i) => (
                <div key={i} className="border border-line rounded-[7px] p-2.5 mb-2">
                  <Field label="Part"><Input value={l.name} onChange={(e) => setLine(i, 'name', e.target.value)} placeholder="Motherboard" /></Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Grade">
                      <Select value={l.grade} onChange={(e) => setLine(i, 'grade', e.target.value)}>
                        {GRADES.map((g) => <option key={g.val} value={g.val}>{g.label}</option>)}
                      </Select>
                    </Field>
                    <Field label="Cost (₦)"><Input inputMode="numeric" value={l.cost} onChange={(e) => setLine(i, 'cost', e.target.value)} /></Field>
                  </div>
                  <button type="button" className="btn-outline btn-sm" onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))}>Remove part</button>
                </div>
              ))}
              <button type="button" className="btn-outline btn-sm mb-3" onClick={() => setLines((ls) => [...ls, { name: '', grade: 'ORIGINAL', cost: '' }])}>+ Add a part</button>

              {formError && <div className="field-error mb-2.5">{formError}</div>}
              <div className="flex gap-2">
                <button type="submit" className="btn-primary btn-sm" disabled={busy}>{busy ? 'Sending…' : 'Send to customer'}</button>
                <button type="button" className="btn-outline btn-sm" onClick={() => setProposing(false)}>Back</button>
              </div>
            </Ticket>
          </form>
        ) : (
          <button className="btn-outline btn-sm mt-3" onClick={() => setProposing(true)}>Propose a change to the price</button>
        )
      )}

      {/* Earlier decisions */}
      {decided.length > 0 && (
        <div className="mt-4">
          <div className="text-sm font-semibold text-ink mb-2">Price changes</div>
          {decided.map((c) => (
            <Ticket key={c.id} noPerf>
              <TicketRow>
                <span className="font-mono font-bold text-[13px]">{formatNaira(c.newTotal)}</span>
                <span className={c.status === 'APPROVED' ? 'badge-success' : 'badge-alert'}>{humanize(c.status)}</span>
              </TicketRow>
              <div className="text-ink-mute text-[13px] mt-1">{c.reason}</div>
              <div className="text-ink-mute text-xs mt-1">
                {c.decisionAction === 'CONTINUE_ORIGINAL' ? 'Continued with the original repair · ' : c.decisionAction === 'CANCEL' ? 'Job cancelled · ' : ''}
                {formatDateTime(c.decidedAt || c.createdAt)}
              </div>
            </Ticket>
          ))}
        </div>
      )}
    </>
  );
}
