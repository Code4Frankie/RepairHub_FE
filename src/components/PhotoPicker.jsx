import React, { useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

// Uploads each chosen photo straight away (POST /media) and keeps { id, url, thumbUrl }.
// The parent sends photos.map((p) => p.id) as mediaIds with its own request.
export default function PhotoPicker({ photos, onChange, max = 5, label = 'Photos' }) {
  const { toast, toastError } = useToast();
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  async function pick(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const room = max - photos.length;
    if (files.length > room) toast(`You can add ${max} photos at most.`, 'error');

    setBusy(true);
    const added = [];
    for (const file of files.slice(0, Math.max(room, 0))) {
      if (!ALLOWED.includes(file.type)) { toast(`${file.name}: use a JPEG, PNG or WebP image.`, 'error'); continue; }
      if (file.size > MAX_BYTES) { toast(`${file.name} is over 5 MB.`, 'error'); continue; }
      const form = new FormData();
      form.append('file', file);
      try {
        const { data } = await api.upload('/media', form);
        added.push({ id: data.id, url: data.url, thumbUrl: data.thumbUrl });
      } catch (err) {
        toastError(err);
      }
    }
    if (added.length) onChange([...photos, ...added]);
    setBusy(false);
  }

  return (
    <div className="mb-3.5">
      <div className="text-[13px] font-semibold text-ink mb-1.5">
        {label} <span className="text-ink-mute font-normal">(optional, up to {max})</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {photos.map((p) => (
          <div key={p.id} className="relative">
            <img src={p.thumbUrl || p.url} alt="" className="w-full aspect-square object-cover rounded-md" />
            <button
              type="button"
              aria-label="Remove photo"
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-ink text-white text-xs leading-none"
              onClick={() => onChange(photos.filter((x) => x.id !== p.id))}
            >×</button>
          </div>
        ))}
        {photos.length < max && (
          <button
            type="button"
            disabled={busy}
            onClick={() => input.current?.click()}
            className="aspect-square rounded-md border border-dashed border-line text-ink-mute text-xs flex items-center justify-center"
          >
            {busy ? 'Uploading…' : '+ Add'}
          </button>
        )}
      </div>
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick} />
    </div>
  );
}
