import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth, homeFor } from '../lib/AuthContext.jsx';
import { Ticket } from '../components/ui.jsx';
import Logo from '../components/Logo.jsx';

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

// The three tilted photo cards from the Figma landing screen.
function HeroFan() {
  return (
    <div className="flex items-center justify-center h-[230px] md:h-[380px] mb-6 md:mb-8" aria-hidden="true">
      <img
        src="/img/hero-1.webp" alt=""
        className="h-[170px] md:h-[270px] w-auto rounded-2xl object-cover shadow-md -rotate-[8deg] -mr-5 md:-mr-10 translate-y-3"
      />
      <img
        src="/img/hero-3.webp" alt=""
        className="relative z-10 h-[210px] md:h-[340px] w-auto rounded-2xl border-4 border-white shadow-xl"
      />
      <img
        src="/img/hero-2.webp" alt=""
        className="h-[170px] md:h-[270px] w-auto rounded-2xl object-cover shadow-md rotate-[8deg] -ml-5 md:-ml-10 translate-y-3"
      />
    </div>
  );
}

export default function Landing() {
  const { isLoggedIn, user } = useAuth();
  if (isLoggedIn) return <Navigate to={homeFor(user?.role)} replace />;

  return (
    <div className="min-h-screen bg-steel pb-10">
      <header className="flex items-center gap-2.5 py-4 px-4 md:px-8 max-w-[1200px] mx-auto">
        <Logo size={36} className="flex-1" />
        <Link to="/login" className="text-brand font-medium text-[15px] underline underline-offset-4">Sign In</Link>
      </header>

      <div className="max-w-[480px] md:max-w-[1100px] mx-auto px-4 md:px-8">
        <section className="pt-4 md:pt-6 pb-8 text-center">
          <HeroFan />
          <h1 className="text-ink text-[28px] md:text-[44px] leading-tight font-bold mb-3">
            Fast, reliable repairs at your doorstep.
          </h1>
          <p className="text-ink-mute text-[15px] md:text-[17px] mb-7 md:max-w-[560px] md:mx-auto">
            Book verified pros for your gadgets, electrical and electronics. Compare itemised quotes before you decide.
          </p>
          <div className="flex flex-col md:flex-row md:justify-center gap-2.5 md:gap-4">
            <Link to="/register" className="btn-primary md:w-auto md:px-12">I need a repair</Link>
            <Link to="/register?as=technician" className="btn-outline md:w-auto md:px-12">Join as a technician</Link>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-6">
            {CATEGORIES.map((c) => (
              <span key={c} className="text-[12px] text-ink-mute border border-line rounded-full px-3 py-1 bg-paper">{c}</span>
            ))}
          </div>
        </section>

        <section className="mb-7 md:mb-12">
          <h2 className="font-display text-ink text-[18px] md:text-[22px] font-semibold mb-3">How it works</h2>
          <div className="md:grid md:grid-cols-3 md:gap-4">
            {STEPS.map(([n, title, text]) => (
              <Ticket key={n} noPerf className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-brand text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">{n}</span>
                <div>
                  <div className="font-semibold text-ink text-sm">{title}</div>
                  <div className="text-ink-mute text-[13px]">{text}</div>
                </div>
              </Ticket>
            ))}
          </div>
        </section>

        <section className="mb-7 md:mb-12">
          <h2 className="font-display text-ink text-[18px] md:text-[22px] font-semibold mb-3">Why RepairHub</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
            {BENEFITS.map(([icon, title, text]) => (
              <div key={title} className="border border-line rounded-2xl bg-paper p-3 md:p-5">
                <div className="text-lg mb-1">{icon}</div>
                <div className="font-semibold text-ink text-[13px] md:text-[15px]">{title}</div>
                <div className="text-ink-mute text-xs md:text-[13px] mt-0.5">{text}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="text-center">
          <h2 className="font-display text-ink text-[18px] md:text-[22px] font-semibold mb-3">Ready to get it fixed?</h2>
          <Link to="/register" className="btn-primary md:w-auto md:px-12">I need a repair</Link>
          <p className="text-ink-mute text-xs mt-6">© {new Date().getFullYear()} RepairHub</p>
        </section>
      </div>
    </div>
  );
}
