import React from 'react';
import { Link, useParams } from 'react-router-dom';

// Confirmation shown after a repair request is submitted (matches the Figma "Request Sent" screen).
export default function RequestSent() {
  const { id } = useParams();
  return (
    <div className="max-w-[480px] mx-auto min-h-screen bg-steel flex flex-col px-4">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <span className="w-[120px] h-[120px] rounded-full bg-brand flex items-center justify-center shadow-lg">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h1 className="text-ink text-[22px] font-bold mt-5">Request Sent</h1>
        <p className="text-ink-mute text-[14px] mt-1">Your request is now with technicians near you. Quotes will arrive here.</p>
      </div>
      <div className="pb-8 flex flex-col gap-2.5">
        <Link to={`/request/${id}`} className="btn-primary">Track Progress</Link>
        <Link to="/home" className="btn-outline text-brand">Go to Dashboard</Link>
      </div>
    </div>
  );
}
