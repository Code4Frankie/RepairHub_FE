import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { useToast } from '../lib/ToastContext.jsx';
import { CLAIM_STATUS, formatDateTime, humanize, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Field, Textarea } from '../components/Field.jsx';
import { Ticket, TicketRow, Badge, SkeletonCards, EmptyState } from '../components/ui.jsx';

const photoUrl = (p) => (typeof p === 'string' ? p : p?.url || p?.secureUrl || null);

export default function ClaimDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { toast, toastError } = useToast();
  const isTech = user?.role === 'TECHNICIAN';
  const isAdmin = user?.role === 'ADMIN';

  const [claim, setClaim] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState('UPHELD');
  const [adminReason, setAdminReason] = useState('');

  const load = useCallback(() => {
    api.get(`/claims/${id}`).then(({ data }) => setClaim(data.claim)).catch((e) => setError(e.message));
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function act(path, body, message) {
    setBusy(true);
    try {
      await api.post(path, body);
      toast(message, 'success');
      setDeclining(false);
      load();
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(false);
    }
  }

  const shellProps = { title: 'Warranty claim', back: true, activePath: location.pathname };
  if (error) return <Shell {...shellProps}><EmptyState icon="⚠️" text={error} /></Shell>;
  if (!claim) return <Shell {...shellProps}><SkeletonCards n={2} /></Shell>;

  return (
    <Shell {...shellProps}>
      <Ticket>
        <TicketRow>
          <span className="font-mono text-ink-mute text-[11px]">{shortId(claim.id)}</span>
          <Badge map={CLAIM_STATUS} value={claim.status} />
        </TicketRow>
        <h2 className="font-display text-[17px] text-ink mt-2">{claim.job?.deviceBrand} {claim.job?.deviceModel}</h2>
        <div className="border-t border-line my-3.5" />
        <div className="text-ink-mute text-[13px]">{claim.description}</div>
        {claim.photos?.length > 0 && (
          <div className="grid grid-cols-3 gap-1.5 mt-2.5">
            {claim.photos.map(photoUrl).filter(Boolean).map((u) => <img key={u} src={u} alt="" className="w-full aspect-square object-cover rounded-md" />)}
          </div>
        )}
        <div className="text-ink-mute text-xs mt-2">Raised {formatDateTime(claim.createdAt)}</div>
      </Ticket>

      {claim.status === 'OPEN' && (
        <Ticket noPerf>
          <div className="text-ink text-[13px]">
            {isTech
              ? 'Please accept or decline this claim. If it is not answered within 24 hours it goes to an admin.'
              : 'Waiting for your technician to respond. If there is no answer within 24 hours, an admin will review it.'}
          </div>
        </Ticket>
      )}
      {claim.status === 'ACCEPTED' && (
        <Ticket noPerf>
          <div className="text-ink text-[13px]">
            {isTech ? 'You accepted this claim. Mark it as fixed when the repair is done.' : 'Your technician accepted the claim and will fix the problem.'}
          </div>
        </Ticket>
      )}
      {claim.status === 'DECLINED' && (
        <Ticket noPerf className="bg-alert-bg border-alert">
          <div className="text-alert font-semibold text-[13px]">Declined by the technician</div>
          {claim.declineReason && <div className="text-ink text-[13px] mt-1">{claim.declineReason}</div>}
          <div className="text-ink-mute text-xs mt-1">An admin will review this claim.</div>
        </Ticket>
      )}
      {claim.status === 'RESOLVED' && (
        <Ticket noPerf>
          <div className="font-semibold text-ink text-[13px]">Resolved: {humanize(claim.outcome)}</div>
          {claim.outcomeReason && <div className="text-ink-mute text-[13px] mt-1">{claim.outcomeReason}</div>}
          <div className="text-ink-mute text-xs mt-1">{formatDateTime(claim.resolvedAt)}</div>
        </Ticket>
      )}

      {/* Technician actions */}
      {isTech && claim.status === 'OPEN' && !declining && (
        <div className="flex gap-2 mt-3">
          <button className="btn-primary btn-sm" disabled={busy} onClick={() => act(`/claims/${id}/respond`, { action: 'ACCEPT' }, 'Claim accepted')}>Accept claim</button>
          <button className="btn-outline btn-sm" onClick={() => setDeclining(true)}>Decline</button>
        </div>
      )}
      {isTech && claim.status === 'OPEN' && declining && (
        <form className="mt-3" onSubmit={(e) => { e.preventDefault(); act(`/claims/${id}/respond`, { action: 'DECLINE', reason: reason.trim() }, 'Claim declined'); }}>
          <Field label="Why are you declining?" hint="Required. The customer and the admin will read this.">
            <Textarea required minLength={3} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            <button type="submit" className="btn-outline border-alert text-alert btn-sm" disabled={busy || reason.trim().length < 3}>Decline claim</button>
            <button type="button" className="btn-outline btn-sm" onClick={() => setDeclining(false)}>Back</button>
          </div>
        </form>
      )}
      {isTech && claim.status === 'ACCEPTED' && (
        <form className="mt-3" onSubmit={(e) => { e.preventDefault(); act(`/claims/${id}/resolve`, note.trim() ? { note: note.trim() } : {}, 'Marked as fixed'); }}>
          <Field label={<>Note <span className="text-ink-mute font-normal">(optional)</span></>}>
            <Textarea maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <button type="submit" className="btn-primary btn-sm" disabled={busy}>Mark as fixed</button>
        </form>
      )}

      {/* Admin decision: shown while the claim is unresolved */}
      {isAdmin && claim.status !== 'RESOLVED' && !claim.escalated && (
        <Ticket noPerf><div className="text-ink-mute text-[13px]">Not ready for review yet. An admin can decide once the technician declines it or 24 hours pass without an answer.</div></Ticket>
      )}
      {isAdmin && claim.status !== 'RESOLVED' && claim.escalated && (
        <form className="mt-3" onSubmit={(e) => { e.preventDefault(); act(`/admin/claims/${id}/resolve`, { outcome, reason: adminReason.trim() }, 'Claim resolved'); }}>
          <Field label="Decision">
            <div className="flex gap-2">
              <button type="button" className={outcome === 'UPHELD' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'} onClick={() => setOutcome('UPHELD')}>Uphold (customer is right)</button>
              <button type="button" className={outcome === 'DISMISSED' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'} onClick={() => setOutcome('DISMISSED')}>Dismiss</button>
            </div>
          </Field>
          <Field label="Reason" hint="Required. Both the customer and the technician will read this.">
            <Textarea required minLength={3} maxLength={1000} value={adminReason} onChange={(e) => setAdminReason(e.target.value)} />
          </Field>
          <button type="submit" className="btn-primary btn-sm" disabled={busy || adminReason.trim().length < 3}>Resolve claim</button>
        </form>
      )}

      <Link to={isAdmin ? `/admin/job/${claim.jobId}` : `/job/${claim.jobId}`} className="btn-outline btn-sm inline-flex mt-4">View the job</Link>
    </Shell>
  );
}
