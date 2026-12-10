import React from 'react';
import { Link, useParams } from 'react-router-dom';

// Confirmation shown after a repair request is submitted (matches the Figma "Request Sent" screen).
export default function RequestSent() {
  const { id } = useParams();
  return (
    <div
      className="min-h-screen bg-steel bg-cover bg-center flex items-center justify-center px-4 py-8"
      style={{ backgroundImage: 'url(/img/swirl.webp)' }}
    >
      <div className="w-full max-w-[460px] bg-white rounded-[32px] shadow-xl px-8 py-10 text-center">
        <span className="w-[96px] h-[96px] rounded-full bg-brand flex items-center justify-center shadow-lg mx-auto">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h1 className="text-ink text-[24px] font-bold mt-5">Request Sent</h1>
        <p className="text-ink-mute text-[14px] mt-1 mb-8">Your request is now with technicians near you. Quotes will arrive here.</p>
        <div className="flex flex-col gap-2.5">
          <Link to={`/request/${id}`} className="btn-primary">Track Progress</Link>
          <Link to="/home" className="btn-outline text-brand">Go to Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
