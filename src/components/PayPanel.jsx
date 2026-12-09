import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { formatNaira } from '../lib/format.js';
import { Ticket } from './ui.jsx';

// Customer: pay for a READY job online (Paystack). After paying, Paystack sends the customer back to
// this page with ?reference=..., which is checked with the server and completes the job.
export default function PayPanel({ job, reload }) {
  const { toast, toastError } = useToast();
  const [params, setParams] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const checked = useRef(false);

  const reference = params.get('reference') || params.get('trxref');

  useEffect(() => {
    if (!reference || checked.current) return;
    checked.current = true;
    setChecking(true);
    api.post(`/jobs/${job.id}/pay/verify`, { reference })
      .then(({ data }) => {
        if (data.paid) toast('Payment received. Your repair is complete.', 'success');
        else toast('The payment was not completed.', 'error');
      })
      .catch(toastError)
      .finally(() => {
        setChecking(false);
        setParams({}, { replace: true });
        reload();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  async function pay() {
    setBusy(true);
    try {
      const { data } = await api.post(`/jobs/${job.id}/pay`);
      window.location.assign(data.authorizationUrl);
    } catch (err) {
      toastError(err);
      setBusy(false);
    }
  }

  if (checking) {
    return <Ticket noPerf><div className="text-ink-mute text-[13px]">Confirming your payment…</div></Ticket>;
  }
  if (job.status !== 'READY') return null;

  return (
    <Ticket noPerf>
      <div className="font-semibold text-ink text-[13px]">Pay online</div>
      <div className="text-ink-mute text-[13px] mt-0.5">
        Pay {formatNaira(job.total)} by card or bank transfer. You can also pay your technician in cash.
      </div>
      <button className="btn-primary btn-sm mt-2.5" onClick={pay} disabled={busy}>
        {busy ? 'Opening payment…' : `Pay ${formatNaira(job.total)}`}
      </button>
    </Ticket>
  );
}
