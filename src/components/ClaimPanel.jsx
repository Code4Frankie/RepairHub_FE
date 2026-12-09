import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { Field, Textarea } from './Field.jsx';
import PhotoPicker from './PhotoPicker.jsx';
import { Ticket } from './ui.jsx';

// Customer: report a problem on a completed job while the warranty is running.
export default function ClaimPanel({ job }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [photos, setPhotos] = useState([]);

  const inWarranty = job.warrantyEndsAt && new Date(job.warrantyEndsAt) > new Date();

  if (!inWarranty) {
    return <p className="text-ink-mute text-xs mt-3">The warranty on this job has ended, so new claims can no longer be raised.</p>;
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post(`/jobs/${job.id}/claims`, { description: description.trim(), ...(photos.length ? { mediaIds: photos.map((p) => p.id) } : {}) });
      toast('Claim sent to your technician', 'success');
      navigate(`/claim/${data.claim.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send the claim');
      setBusy(false);
    }
  }

  return (
    <Ticket noPerf className="mt-3">
      <div className="font-semibold text-ink text-[13px]">Something wrong with the repair?</div>
      {!open ? (
        <div className="flex gap-2 mt-2">
          <button className="btn-outline btn-sm" onClick={() => setOpen(true)}>Raise a warranty claim</button>
          <Link to="/claims" className="btn-outline btn-sm">My claims</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-2">
          <Field label="What is the problem?" hint="At least 10 characters. Say what is not working and when it started.">
            <Textarea required minLength={10} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <PhotoPicker photos={photos} onChange={setPhotos} label="Photos of the problem" />
          {error && <div className="field-error mb-2.5">{error}</div>}
          <div className="flex gap-2">
            <button type="submit" className="btn-primary btn-sm" disabled={busy || description.trim().length < 10}>{busy ? 'Sending…' : 'Send claim'}</button>
            <button type="button" className="btn-outline btn-sm" onClick={() => setOpen(false)}>Back</button>
          </div>
        </form>
      )}
    </Ticket>
  );
}
