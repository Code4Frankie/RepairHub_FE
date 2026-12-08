import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { formatDateTime, formatNaira, humanize, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Field, Input, Select } from '../components/Field.jsx';
import { Ticket, TicketRow, SectionTitle, SkeletonCards, EmptyState } from '../components/ui.jsx';

const GRADES = [
  { val: 'ORIGINAL', label: 'Original' },
  { val: 'COMPATIBLE', label: 'Compatible' },
  { val: 'USED', label: 'Used' },
];

const emptyLine = () => ({ name: '', grade: 'ORIGINAL', cost: '' });
const toInt = (v) => (v === '' || v === null || v === undefined ? NaN : Number(v));

export default function TechRequestDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast, toastError } = useToast();

  const [request, setRequest] = useState(null);
  const [error, setError] = useState('');
  const [mine, setMine] = useState(null); // this technician's quotes on the request
  const [form, setForm] = useState({ diagnosisFee: '', labour: '', estimatedHours: '', warrantyDays: '30' });
  const [lines, setLines] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.get(`/technicians/requests/${id}`)
      .then(({ data }) => {
        setRequest(data.request);
        if (data.request.hasQuoted) {
          api.get(`/requests/${id}/quotes`).then(({ data: q }) => setMine(q.items)).catch(() => setMine([]));
        }
      })
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setLine = (i, k, v) => setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, [k]: v } : l)));

  const partsTotal = lines.reduce((sum, l) => sum + (toInt(l.cost) || 0), 0);
  const total = (toInt(form.diagnosisFee) || 0) + (toInt(form.labour) || 0) + partsTotal;

  async function submit(e) {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const nums = {
      diagnosisFee: toInt(form.diagnosisFee),
      labour: toInt(form.labour),
      estimatedHours: toInt(form.estimatedHours),
      warrantyDays: toInt(form.warrantyDays),
    };
    if (Object.values(nums).some((n) => !Number.isInteger(n) || n < 0)) {
      setFormError('Use whole numbers only, for example 5000 or 2. No decimals.');
      return;
    }

    const body = {
      ...nums,
      lines: lines
        .filter((l) => l.name.trim())
        .map((l) => ({ name: l.name.trim(), grade: l.grade, cost: toInt(l.cost) || 0 })),
    };

    setBusy(true);
    try {
      await api.post(`/requests/${id}/quotes`, body);
      toast('Quote sent', 'success');
      navigate('/tech');
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const map = {};
        err.errors.forEach((fe) => { map[fe.field] = fe.message; });
        setFieldErrors(map);
      }
      setFormError(err.message || 'Could not send the quote');
      setBusy(false);
    }
  }

  async function withdraw(quoteId) {
    if (!confirm('Withdraw this quote?')) return;
    try {
      await api.post(`/quotes/${quoteId}/withdraw`);
      toast('Quote withdrawn', 'success');
      load();
    } catch (err) { toastError(err); }
  }

  return (
    <Shell title="Request" back activePath={location.pathname}>
      {error && <EmptyState icon="⚠️" text={error} />}
      {!request && !error && <SkeletonCards n={2} />}

      {request && (
        <>
          <Ticket>
            <TicketRow>
              <span className="font-mono text-ink-mute text-[11px]">{shortId(request.id)}</span>
              <span className="text-ink-mute text-xs">Quotes close {formatDateTime(request.quoteDeadline)}</span>
            </TicketRow>
            <h2 className="font-display text-[17px] text-ink mt-2">{request.deviceBrand} {request.deviceModel}</h2>
            <div className="border-t border-line my-3.5" />
            <div className="text-ink-mute text-[13px]">{request.description}</div>
            <div className="border-t border-line my-3.5" />
            <TicketRow><span className="text-ink-mute text-[13px]">Handover</span><span className="text-[13px]">{humanize(request.serviceMode)}</span></TicketRow>
          </Ticket>

          {request.hasQuoted ? (
            <>
              <SectionTitle>Your quote</SectionTitle>
              {!mine && <SkeletonCards n={1} />}
              {mine && mine.map((q) => (
                <Ticket key={q.id}>
                  <TicketRow>
                    <span className="font-mono font-bold text-ink text-base">{formatNaira(q.total)}</span>
                    <span className="text-ink-mute text-[13px]">{humanize(q.status)}</span>
                  </TicketRow>
                  <div className="text-ink-mute text-[13px] mt-1.5">
                    Diagnosis {formatNaira(q.diagnosisFee)} · Labour {formatNaira(q.labour)} · {q.warrantyDays} day warranty
                  </div>
                  {q.status === 'ACTIVE' && (
                    <button className="btn-outline btn-sm mt-2.5" onClick={() => withdraw(q.id)}>Withdraw quote</button>
                  )}
                </Ticket>
              ))}
              <p className="text-ink-mute text-[13px] mt-2">You have an active quote on this request. The customer will choose between quotes.</p>
            </>
          ) : (
            <form onSubmit={submit} className="mt-4">
              <SectionTitle>Send a quote</SectionTitle>
              <Field label="Diagnosis fee (₦)" htmlFor="df" error={fieldErrors.diagnosisFee} hint="Charged if the customer cancels after diagnosis.">
                <Input id="df" inputMode="numeric" required placeholder="5000" value={form.diagnosisFee} onChange={set('diagnosisFee')} />
              </Field>
              <Field label="Labour (₦)" htmlFor="lab" error={fieldErrors.labour}>
                <Input id="lab" inputMode="numeric" required placeholder="15000" value={form.labour} onChange={set('labour')} />
              </Field>
              <Field label="Estimated hours" htmlFor="hrs" error={fieldErrors.estimatedHours} hint="Whole hours.">
                <Input id="hrs" inputMode="numeric" required placeholder="2" value={form.estimatedHours} onChange={set('estimatedHours')} />
              </Field>
              <Field label="Warranty (days)" htmlFor="war" error={fieldErrors.warrantyDays}>
                <Input id="war" inputMode="numeric" required placeholder="30" value={form.warrantyDays} onChange={set('warrantyDays')} />
              </Field>

              <div className="text-sm font-semibold text-ink mt-4 mb-2">Parts <span className="text-ink-mute font-normal">(optional)</span></div>
              {lines.map((l, i) => (
                <Ticket key={i} noPerf>
                  <Field label="Part">
                    <Input placeholder="iPhone 12 screen" value={l.name} onChange={(e) => setLine(i, 'name', e.target.value)} />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Grade">
                      <Select value={l.grade} onChange={(e) => setLine(i, 'grade', e.target.value)}>
                        {GRADES.map((g) => <option key={g.val} value={g.val}>{g.label}</option>)}
                      </Select>
                    </Field>
                    <Field label="Cost (₦)">
                      <Input inputMode="numeric" placeholder="20000" value={l.cost} onChange={(e) => setLine(i, 'cost', e.target.value)} />
                    </Field>
                  </div>
                  <button type="button" className="btn-outline btn-sm" onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))}>Remove part</button>
                </Ticket>
              ))}
              <button type="button" className="btn-outline btn-sm mb-4" onClick={() => setLines((ls) => [...ls, emptyLine()])}>+ Add a part</button>

              <Ticket noPerf>
                <TicketRow>
                  <span className="font-semibold text-[13px]">Total the customer will see</span>
                  <span className="font-mono font-bold">{formatNaira(total)}</span>
                </TicketRow>
              </Ticket>

              {formError && <div className="field-error mb-2.5">{formError}</div>}
              <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send quote'}</button>
            </form>
          )}
        </>
      )}
    </Shell>
  );
}
