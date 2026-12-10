import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth, homeFor } from '../lib/AuthContext.jsx';
import { Icon } from '../components/Shell.jsx';

// "Welcome to RepairHub": the choose-your-role screen from the Figma design.
const CHOICES = [
  { to: '/register', icon: 'repairs', title: 'I need a repair', text: 'Find and book high-rated technicians nearby.' },
  { to: '/register?as=technician', icon: 'user', title: 'Join as a Technician', text: 'Register your business and find clients.' },
];

export default function Welcome() {
  const { isLoggedIn, user } = useAuth();
  if (isLoggedIn) return <Navigate to={homeFor(user?.role)} replace />;

  return (
    <div
      className="min-h-screen bg-steel bg-cover bg-center flex flex-col items-center justify-center px-4 py-10"
      style={{ backgroundImage: 'url(/img/welcome-bg.webp)' }}
    >
      <h1 className="text-ink text-[28px] md:text-[40px] font-bold text-center">Welcome to RepairHub</h1>
      <p className="text-ink-mute text-[15px] md:text-[20px] mt-2 mb-8 md:mb-12 text-center">Choose how you&rsquo;d like to use this platform</p>
      <div className="w-full max-w-[420px] md:max-w-[740px] grid md:grid-cols-2 gap-3 md:gap-8">
        {CHOICES.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="flex items-center gap-4 rounded-[24px] bg-white/80 backdrop-blur border border-white shadow-md hover:shadow-lg hover:border-brand transition px-5 py-6"
          >
            <span className="w-14 h-14 rounded-full bg-brand-tint text-brand flex items-center justify-center flex-shrink-0">
              <Icon name={c.icon} size={26} />
            </span>
            <span className="flex-1">
              <span className="block font-semibold text-ink text-[16px]">{c.title}</span>
              <span className="block text-ink-mute text-[13px] mt-0.5">{c.text}</span>
            </span>
            <span className="text-brand text-xl" aria-hidden="true">›</span>
          </Link>
        ))}
      </div>
      <p className="text-[14px] text-ink-mute mt-8">
        Already have an account? <Link to="/login" className="text-brand font-semibold underline underline-offset-4">Sign in</Link>
      </p>
    </div>
  );
}
