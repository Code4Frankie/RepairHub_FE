import React from 'react';

export function Field({ label, hint, error, children, htmlFor }) {
  return (
    <div className="mb-3.5">
      {label && <label htmlFor={htmlFor} className="field-label">{label}</label>}
      {children}
      {hint && <div className="field-hint">{hint}</div>}
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}

export const Input = React.forwardRef((props, ref) => <input ref={ref} className="field-input" {...props} />);
export const Select = React.forwardRef((props, ref) => <select ref={ref} className="field-input" {...props} />);
export const Textarea = React.forwardRef((props, ref) => <textarea ref={ref} className="field-input min-h-[84px] resize-y" {...props} />);

// Password box with a show/hide eye button. Takes the same props as <Input>.
export function PasswordInput({ className = '', ...props }) {
  const [shown, setShown] = React.useState(false);
  return (
    <div className="relative">
      <input
        {...props}
        type={shown ? 'text' : 'password'}
        className={`field-input pr-11 ${className}`}
      />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
        className="absolute right-0 top-0 h-full w-11 flex items-center justify-center text-ink-mute hover:text-ink"
        tabIndex={0}
      >
        {shown ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.8 19.8 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a19.7 19.7 0 0 1-3.17 4.19" />
            <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}
