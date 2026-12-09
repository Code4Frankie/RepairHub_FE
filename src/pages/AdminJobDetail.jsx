import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { CLAIM_STATUS, JOB_STATUS, formatDate, formatDateTime, formatNaira, humanize, shortId } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import { Ticket, TicketRow, Badge, SectionTitle, SkeletonCards, EmptyState } from '../components/ui.jsx';

export default function AdminJobDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/admin/jobs/${id}`).then(({ data }) => setJob(data.job)).catch((e) => setError(e.message));
  }, [id]);

  const shellProps = { title: 'Job', back: true, activePath: location.pathname };
  if (error) return <Shell {...shellProps}><EmptyState icon="⚠️" text={error} /></Shell>;
  if (!job) return <Shell {...shellProps}><SkeletonCards n={2} /></Shell>;

  return (
    <Shell {...shellProps}>
      <Ticket>
        <TicketRow>
          <span className="font-mono text-ink-mute text-[11px]">{shortId(job.id)}</span>
          <Badge map={JOB_STATUS} value={job.status} />
        </TicketRow>
        <h2 className="font-display text-[17px] text-ink mt-2">{job.request?.deviceBrand} {job.request?.deviceModel}</h2>
        {job.request?.description && <div className="text-ink-mute text-[13px] mt-1">{job.request.description}</div>}
        <div className="border-t border-line my-3" />
        <TicketRow><span className="text-ink-mute text-[13px]">Total</span><span className="font-mono text-ink">{formatNaira(job.total)}</span></TicketRow>
        <TicketRow><span className="text-ink-mute text-[13px]">Diagnosis fee</span><span className="font-mono text-ink">{formatNaira(job.diagnosisFee)}</span></TicketRow>
        <TicketRow><span className="text-ink-mute text-[13px]">Commission ({Math.round(job.commissionRate * 100)}%)</span><span className="font-mono text-ink">{formatNaira(job.commissionAmount)}</span></TicketRow>
        {job.warrantyEndsAt && <div className="text-ink-mute text-xs mt-2">Warranty until {formatDate(job.warrantyEndsAt)}</div>}
        {job.cancelledAt && (
          <div className="text-alert text-[13px] mt-2">
            Cancelled by {humanize(job.cancelledBy)} on {formatDate(job.cancelledAt)}{job.cancelReason ? `: ${job.cancelReason}` : ''}
          </div>
        )}
      </Ticket>

      <SectionTitle>People</SectionTitle>
      <Ticket noPerf>
        <div className="text-[13px] text-ink"><b>Customer:</b> {job.customer?.fullName}</div>
        <div className="text-ink-mute text-xs">{job.customer?.email} · {job.customer?.phone}</div>
        <div className="text-[13px] text-ink mt-2"><b>Technician:</b> {job.technician?.fullName}</div>
        <div className="text-ink-mute text-xs">{job.technician?.email} · {job.technician?.phone}</div>
        <div className="text-ink-mute text-xs">{job.technician?.workshopAddress}</div>
      </Ticket>

      {job.payment && (
        <>
          <SectionTitle>Payment</SectionTitle>
          <Ticket noPerf>
            <TicketRow>
              <span className="text-[13px] text-ink">{humanize(job.payment.kind)} · {humanize(job.payment.method)}</span>
              <span className="font-mono text-ink">{formatNaira(job.payment.amount)}</span>
            </TicketRow>
            <div className="text-ink-mute text-xs mt-1">{formatDateTime(job.payment.recordedAt)}</div>
          </Ticket>
        </>
      )}

      {job.parts?.length > 0 && (
        <>
          <SectionTitle>Parts used</SectionTitle>
          <Ticket noPerf>
            {job.parts.map((p, i) => (
              <TicketRow key={i}>
                <span className="text-[13px] text-ink">{p.name}{p.grade ? ` (${humanize(p.grade)})` : ''}</span>
                <span className="font-mono text-ink-mute text-[13px]">{formatNaira(p.cost)}</span>
              </TicketRow>
            ))}
          </Ticket>
        </>
      )}

      {job.changes?.length > 0 && (
        <>
          <SectionTitle>Change requests</SectionTitle>
          {job.changes.map((c) => (
            <Ticket key={c.id} noPerf>
              <TicketRow>
                <span className="text-[13px] text-ink">{humanize(c.status)}</span>
                <span className="font-mono text-ink">{formatNaira(c.newTotal)}</span>
              </TicketRow>
              <div className="text-ink-mute text-[13px] mt-1">{c.reason}</div>
              <div className="text-ink-mute text-xs mt-1">{formatDateTime(c.createdAt)}</div>
            </Ticket>
          ))}
        </>
      )}

      {job.claims?.length > 0 && (
        <>
          <SectionTitle>Claims</SectionTitle>
          {job.claims.map((c) => (
            <Link key={c.id} to={`/claim/${c.id}`}>
              <Ticket noPerf>
                <TicketRow>
                  <span className="font-mono text-ink-mute text-[11px]">{shortId(c.id)}</span>
                  <Badge map={CLAIM_STATUS} value={c.status} />
                </TicketRow>
                <div className="text-ink-mute text-[13px] mt-1 line-clamp-2">{c.description}</div>
              </Ticket>
            </Link>
          ))}
        </>
      )}

      <SectionTitle>Timeline</SectionTitle>
      <Ticket noPerf>
        {job.events?.length ? job.events.map((e) => (
          <div key={e.id} className="py-1.5 border-b border-line last:border-0">
            <div className="text-[13px] text-ink">
              {humanize(e.type)}{e.toStatus ? ` → ${humanize(e.toStatus)}` : ''}
            </div>
            {e.note && <div className="text-ink-mute text-[13px]">{e.note}</div>}
            <div className="text-ink-mute text-xs">{formatDateTime(e.createdAt)}</div>
          </div>
        )) : <div className="text-ink-mute text-[13px]">No events.</div>}
      </Ticket>
    </Shell>
  );
}
