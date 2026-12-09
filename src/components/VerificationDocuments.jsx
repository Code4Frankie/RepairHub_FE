import React, { useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { Ticket, SectionTitle } from './ui.jsx';

const SLOTS = [
  { type: 'ID', label: 'Government ID', hint: 'National ID, driver licence or passport' },
  { type: 'PROOF_OF_ADDRESS', label: 'Proof of address', hint: 'Utility bill or similar for your workshop' },
];
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

// Reads which documents the profile already has, if the API reports them (as strings or { type }).
const typesOn = (profile) => (profile?.documents || profile?.verificationDocuments || []).map((d) => (typeof d === 'string' ? d : d?.type)).filter(Boolean);

export default function VerificationDocuments({ profile, onProfile }) {
  const { toast, toastError } = useToast();
  const [sent, setSent] = useState([]); // types uploaded in this visit
  const [busy, setBusy] = useState('');
  const inputs = useRef({});

  const have = new Set([...typesOn(profile), ...sent]);

  async function pick(type, e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED.includes(file.type)) { toast('Use a JPEG, PNG, WebP or PDF file.', 'error'); return; }
    if (file.size > MAX_BYTES) { toast('The file is too big. The limit is 5 MB.', 'error'); return; }

    const form = new FormData();
    form.append('type', type); // text fields go before the file
    form.append('file', file);
    setBusy(type);
    try {
      const { data } = await api.upload('/technicians/verification-documents', form);
      setSent((s) => [...s, type]);
      if (data?.profile) onProfile(data.profile);
      toast('Document uploaded', 'success');
    } catch (err) {
      toastError(err);
    } finally {
      setBusy('');
    }
  }

  return (
    <>
      <SectionTitle>Verification documents</SectionTitle>
      <Ticket noPerf>
        <div className="text-ink-mute text-[13px] mb-2">
          An admin needs both documents before approving you. Only the admin team can see them. JPEG, PNG, WebP or PDF, up to 5 MB each.
        </div>
        {SLOTS.map((s) => (
          <div key={s.type} className="flex items-center justify-between gap-2 py-2 border-t border-line">
            <div>
              <div className="text-[13px] text-ink font-semibold">{s.label} {have.has(s.type) && <span className="text-success">✓</span>}</div>
              <div className="text-ink-mute text-xs">{s.hint}</div>
            </div>
            <button type="button" className="btn-outline btn-sm" disabled={!!busy} onClick={() => inputs.current[s.type]?.click()}>
              {busy === s.type ? 'Uploading…' : have.has(s.type) ? 'Replace' : 'Upload'}
            </button>
            <input
              ref={(el) => { inputs.current[s.type] = el; }}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              onChange={(e) => pick(s.type, e)}
            />
          </div>
        ))}
        <div className="text-ink-mute text-xs mt-1">
          Uploading twice for the same type adds another copy; the admin sees them all. If a ✓ is missing after you reload, check with support before re-uploading.
        </div>
      </Ticket>
    </>
  );
}
