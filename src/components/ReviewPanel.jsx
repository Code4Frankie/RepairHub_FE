import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { formatDate } from '../lib/format.js';
import { Field, Textarea } from './Field.jsx';
import { Ticket } from './ui.jsx';
import Stars, { StarPicker } from './Stars.jsx';

// Completed job: the customer rates it once, the technician sees the rating.
// If reviews are not switched on in the backend (the optional migration), the panel stays hidden.
export default function ReviewPanel({ job, isTech }) {
  const { toast, toastError } = useToast();
  const [state, setState] = useState('loading'); // loading | hidden | ready
  const [review, setReview] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${job.id}/review`)
      .then(({ data }) => { setReview(data.review); setState('ready'); })
      .catch(() => setState('hidden'));
  }, [job.id]);

  if (state !== 'ready') return null;

  async function submit(e) {
    e.preventDefault();
    if (!rating) { toast('Choose a star rating first.', 'error'); return; }
    setBusy(true);
    try {
      const { data } = await api.post(`/jobs/${job.id}/review`, { rating, ...(comment.trim() ? { comment: comment.trim() } : {}) });
      setReview(data.review);
      toast('Thanks for your review', 'success');
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(false);
    }
  }

  if (review) {
    return (
      <Ticket noPerf>
        <div className="font-semibold text-ink text-[13px] mb-1.5">{isTech ? 'Customer review' : 'Your review'}</div>
        <Stars value={review.rating} size={20} />
        {review.comment && <div className="text-ink-mute text-[13px] mt-1.5">{review.comment}</div>}
        <div className="text-ink-mute text-xs mt-1">{formatDate(review.createdAt)}</div>
      </Ticket>
    );
  }

  if (isTech) {
    return (
      <Ticket noPerf>
        <div className="text-ink-mute text-[13px]">The customer has not reviewed this job yet.</div>
      </Ticket>
    );
  }

  return (
    <Ticket noPerf>
      <div className="font-semibold text-ink text-[13px]">How was the repair?</div>
      <form onSubmit={submit} className="mt-2.5">
        <div className="mb-3"><StarPicker value={rating} onChange={setRating} /></div>
        <Field label={<>Comment <span className="text-ink-mute font-normal">(optional)</span></>}>
          <Textarea maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} />
        </Field>
        <button type="submit" className="btn-primary btn-sm" disabled={busy || !rating}>{busy ? 'Sending…' : 'Send review'}</button>
      </form>
    </Ticket>
  );
}
