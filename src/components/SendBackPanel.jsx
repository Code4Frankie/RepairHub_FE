import React, { useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { Field, Textarea } from './Field.jsx';
import { Ticket } from './ui.jsx';
import PhotoPicker from './PhotoPicker.jsx';

// Customer: the job is READY but the repair is not right. Allowed once per job.
export default function SendBackPanel({ job, reload }) {
  const { toast, toastError } = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [photos, setPhotos] = useState([]);

  if (job.status !== 'READY') return null;

  if (job.sentBackOnce) {
    return (
      <Ticket noPerf>
        <div className="text-ink-mute text-[13px]">You already sent this repair back once. If it is still not right, talk to your technician before paying.</div>
      </Ticket>
    );
  }

  async function submit(e) {
    e.preventDefault();
    if (!confirm('Send this repair back to your technician? You can only do this once.')) return;
    setBusy(true);
    try {
      await api.post(`/jobs/${job.id}/send-back`, { reason: reason.trim(), ...(photos.length ? { mediaIds: photos.map((p) => p.id) } : {}) });
      toast('Sent back to your technician', 'success');
      setOpen(false);
      setReason('');
      setPhotos([]);
      reload();
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Ticket noPerf>
      <div className="font-semibold text-ink text-[13px]">Your device is ready</div>
      <div className="text-ink-mute text-[13px] mt-0.5">Check it before you pay. If something is not right, you can send it back once.</div>
      {!open ? (
        <button className="btn-outline btn-sm mt-2.5" onClick={() => setOpen(true)}>Repair is not right</button>
      ) : (
        <form onSubmit={submit} className="mt-2.5">
          <Field label="What is still wrong?" hint="Required. Your technician will read this.">
            <Textarea required maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <PhotoPicker photos={photos} onChange={setPhotos} label="Photos of what is wrong" />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary btn-sm" disabled={busy || !reason.trim()}>{busy ? 'Sending…' : 'Send back'}</button>
            <button type="button" className="btn-outline btn-sm" onClick={() => setOpen(false)}>Back</button>
          </div>
        </form>
      )}
    </Ticket>
  );
}
