import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { humanize } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Field, Textarea } from '../components/Field.jsx';
import { Ticket, SectionTitle, SkeletonCards, EmptyState } from '../components/ui.jsx';

export default function AdminTechnician() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast, toastError } = useToast();
  // The detail endpoint does not return the status, so the list passes it along.
  const status = params.get('status') || 'PENDING';

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    api.get(`/admin/verifications/${id}`).then(({ data: d }) => setData(d)).catch((e) => setError(e.message));
  }, [id]);

  async function decide(path, body, message) {
    setBusy(true);
    try {
      await api.post(`/admin/verifications/${id}/${path}`, body);
      toast(message, 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(false);
    }
  }

  const shellProps = { title: 'Technician', back: true, activePath: location.pathname };
  if (error) return <Shell {...shellProps}><EmptyState icon="⚠️" text={error} /></Shell>;
  if (!data) return <Shell {...shellProps}><SkeletonCards n={2} /></Shell>;

  const t = data.technician;
  return (
    <Shell {...shellProps}>
      <Ticket>
        <h2 className="font-display text-[17px] text-ink">{t.name}</h2>
        <div className="text-ink-mute text-[13px] mt-1">{t.email}</div>
        <div className="text-ink-mute text-[13px]">{t.phone}</div>
        <div className="border-t border-line my-3" />
        <div className="text-[13px] text-ink"><b>Workshop:</b> {t.workshopAddress}</div>
        <div className="text-[13px] text-ink mt-1.5">
          <b>Repairs:</b> {t.categories?.length ? t.categories.map((c) => c.name).join(', ') : 'none selected'}
        </div>
        <div className="text-[13px] text-ink mt-1.5">
          <b>Areas:</b> {t.serviceAreas?.length ? t.serviceAreas.map((a) => `${a.name}${a.city ? `, ${a.city}` : ''}`).join(' · ') : 'none selected'}
        </div>
      </Ticket>

      <SectionTitle>Verification documents</SectionTitle>
      <Ticket noPerf>
        {data.documents?.length ? data.documents.map((d, i) => (
          <div key={`${d.type}-${i}`} className="flex items-center justify-between py-1.5">
            <span className="text-[13px] text-ink">{humanize(d.type)}</span>
            <a href={d.url} target="_blank" rel="noreferrer" className="btn-outline btn-sm">Open</a>
          </div>
        )) : <div className="text-ink-mute text-[13px]">No documents uploaded yet.</div>}
        <div className="text-ink-mute text-xs mt-2">Links expire after 5 minutes. Reload this page to get fresh ones.</div>
      </Ticket>

      {status !== 'PENDING' && (
        <Ticket noPerf>
          <div className="text-ink-mute text-[13px]">This technician is already {status.toLowerCase()}.</div>
        </Ticket>
      )}

      {status === 'PENDING' && !rejecting && (
        <>
          <Field label={<>Note <span className="text-ink-mute font-normal">(optional)</span></>}>
            <Textarea maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            <button className="btn-primary btn-sm" disabled={busy} onClick={() => decide('approve', note.trim() ? { note: note.trim() } : {}, 'Technician approved')}>Approve</button>
            <button className="btn-outline border-alert text-alert btn-sm" onClick={() => setRejecting(true)}>Reject</button>
          </div>
        </>
      )}
      {status === 'PENDING' && rejecting && (
        <form onSubmit={(e) => { e.preventDefault(); decide('reject', { reason: reason.trim() }, 'Technician rejected'); }}>
          <Field label="Reason for rejection" hint="Required. The technician will read this.">
            <Textarea required minLength={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            <button type="submit" className="btn-outline border-alert text-alert btn-sm" disabled={busy || reason.trim().length < 3}>Reject technician</button>
            <button type="button" className="btn-outline btn-sm" onClick={() => setRejecting(false)}>Back</button>
          </div>
        </form>
      )}
    </Shell>
  );
}
