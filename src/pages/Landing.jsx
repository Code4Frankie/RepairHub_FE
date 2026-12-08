import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth, homeFor } from '../lib/AuthContext.jsx';
import { Ticket } from '../components/ui.jsx';

const STEPS = [
  ['1', 'Describe the problem', 'Tell us what is broken, the brand and model, and where you are.'],
  ['2', 'Compare quotes', 'Verified technicians in your area send you their prices and timelines.'],
  ['3', 'Book and track', 'Accept the quote you like and follow the repair step by step.'],
];

const BENEFITS = [
  ['✅', 'Verified technicians', 'Every technician is checked before they can quote.'],
  ['💬', 'Quotes you can compare', 'See the diagnosis fee, labour and parts before you decide.'],
  ['🔧', 'Track every stage', 'From booking to ready for pickup, with updates and photos.'],
  ['🛡️', 'Warranty on repairs', 'Each completed job comes with a warranty period.'],
];

const CATEGORIES = ['Phones & tablets', 'Laptops & computers', 'Home appliances'];

export default function Landing() {
  const { isLoggedIn, user } = useAuth();
  if (isLoggedIn) return <Navigate to={homeFor(user?.role)} replace />;

  return (
    <div className="max-w-[480px] mx-auto min-h-screen bg-steel px-4 pb-10">
      <header className="flex items-center gap-2.5 py-4">
        <span className="w-[30px] h-[30px] rounded-md bg-white flex items-center justify-center">
          <img src="/logo-96.png" alt="" className="w-[22px] h-[22px] object-contain" />
        </span>
        <span className="font-display text-ink text-[17px] font-semibold flex-1">RepairHub</span>
        <Link to="/login" className="text-brand font-semibold text-[13px]">Log in</Link>
      </header>

      <section className="pt-6 pb-7 text-center">
        <img src="/logo-320.png" alt="RepairHub logo" className="w-[96px] h-[96px] object-contain mx-auto mb-4" />
        <h1 className="font-display text-ink text-[26px] leading-tight font-semibold mb-3">
          Get your devices and appliances fixed by verified technicians
        </h1>
        <p className="text-ink-mute text-[15px] mb-5">
          Post what needs repair, compare quotes from trusted technicians near you, and track the job until it is done.
        </p>
        <div className="flex flex-col gap-2.5">
          <Link to="/register" className="btn-primary">Create a free account</Link>
          <Link to="/login" className="btn-outline">I already have an account</Link>
        </div>
        <p className="text-ink-mute text-[13px] mt-4">
          Are you a technician? <Link to="/register?as=technician" className="text-brand font-semibold">Join RepairHub</Link>
        </p>
        <div className="flex flex-wrap gap-2 justify-center mt-5">
          {CATEGORIES.map((c) => (
            <span key={c} className="text-[12px] text-ink-mute border border-line rounded-full px-3 py-1 bg-paper">{c}</span>
          ))}
        </div>
      </section>

      <section className="mb-7">
        <h2 className="font-display text-ink text-[18px] font-semibold mb-3">How it works</h2>
        {STEPS.map(([n, title, text]) => (
          <Ticket key={n} noPerf className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-brand text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">{n}</span>
            <div>
              <div className="font-semibold text-ink text-sm">{title}</div>
              <div className="text-ink-mute text-[13px]">{text}</div>
            </div>
          </Ticket>
        ))}
      </section>

      <section className="mb-7">
        <h2 className="font-display text-ink text-[18px] font-semibold mb-3">Why RepairHub</h2>
        <div className="grid grid-cols-2 gap-2">
          {BENEFITS.map(([icon, title, text]) => (
            <div key={title} className="border border-line rounded-[7px] bg-paper p-3">
              <div className="text-lg mb-1">{icon}</div>
              <div className="font-semibold text-ink text-[13px]">{title}</div>
              <div className="text-ink-mute text-xs mt-0.5">{text}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="text-center">
        <h2 className="font-display text-ink text-[18px] font-semibold mb-2">Ready to get it fixed?</h2>
        <Link to="/register" className="btn-primary">Get started</Link>
        <p className="text-ink-mute text-xs mt-6">© {new Date().getFullYear()} RepairHub</p>
      </section>
    </div>
  );
}
