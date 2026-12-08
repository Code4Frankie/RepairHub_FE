export const formatNaira = (n) =>
  '₦' + Number(n || 0).toLocaleString('en-NG', { maximumFractionDigits: 0 });

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

export const timeAgo = (d) => {
  if (!d) return '—';
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

// Short reference shown on cards, e.g. #A1B2C3
export const shortId = (id) => (id ? `#${String(id).slice(0, 6).toUpperCase()}` : '');

// "DROP_OFF" -> "Drop off"
export const humanize = (s) => (s ? String(s).toLowerCase().replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()) : '');

// Status values below are the backend's own enums (uppercase).
export const REQUEST_STATUS = {
  OPEN: { label: 'Open', cls: 'badge-open' },
  QUOTED: { label: 'Quotes in', cls: 'badge-progress' },
  CLOSED: { label: 'Closed', cls: 'badge-alert' },
};

export const JOB_STATUS = {
  BOOKED: { label: 'Booked', cls: 'badge-open' },
  DIAGNOSED: { label: 'Diagnosed', cls: 'badge-progress' },
  PARTS_ORDERED: { label: 'Parts ordered', cls: 'badge-progress' },
  REPAIRING: { label: 'Repairing', cls: 'badge-progress' },
  AWAITING_APPROVAL: { label: 'Needs your approval', cls: 'badge-alert' },
  READY: { label: 'Ready', cls: 'badge-progress' },
  COMPLETED: { label: 'Completed', cls: 'badge-success' },
  CANCELLED: { label: 'Cancelled', cls: 'badge-alert' },
};

// Ordered pipeline for the tracking timeline. PARTS_ORDERED is optional on the backend,
// so it is only shown when the job has been through it (see JobDetail).
export const JOB_PIPELINE = ['BOOKED', 'DIAGNOSED', 'PARTS_ORDERED', 'REPAIRING', 'READY', 'COMPLETED'];

// Job statuses a customer can still cancel from (backend: allowed until READY).
export const CANCELLABLE_JOB = ['BOOKED', 'DIAGNOSED', 'PARTS_ORDERED', 'REPAIRING'];

// Where a technician can move a job next (mirrors the backend's NEXT table).
// AWAITING_APPROVAL belongs to change requests, COMPLETED to completion, CANCELLED to cancel.
export const NEXT_STATUS = {
  BOOKED: ['DIAGNOSED'],
  DIAGNOSED: ['PARTS_ORDERED', 'REPAIRING'],
  PARTS_ORDERED: ['REPAIRING'],
  REPAIRING: ['READY'],
};

// Payment methods the technician can record when completing a job.
export const PAYMENT_METHODS = [
  { val: 'CASH', label: 'Cash' },
  { val: 'TRANSFER', label: 'Bank transfer' },
  { val: 'CARD', label: 'Card' },
  { val: 'OTHER', label: 'Other' },
];

// How the device gets to the technician. The backend accepts at least DROP_OFF; add the other
// values your database enum has (check migrations/001_enums_and_lookups.sql) to offer them.
export const SERVICE_MODES = [{ val: 'DROP_OFF', label: 'I will drop it off' }];

const ICON_RULES = [
  [/phone|mobile/i, '📱'], [/laptop|computer|pc/i, '💻'], [/tablet/i, '📟'],
  [/fridge|refrigerat/i, '🧊'], [/wash(ing)?/i, '🌀'], [/ac|air\s?cond/i, '❄️'],
  [/microwave|oven|cooker/i, '🍳'], [/tv|television/i, '📺'], [/generator/i, '⚡'],
  [/furniture|chair|sofa|wood/i, '🪑'], [/plumb/i, '🚰'], [/electric/i, '🔌'],
  [/carpentry|carpenter/i, '🪚'], [/print/i, '🖨️'],
];
export const iconForCategory = (name = '') => (ICON_RULES.find(([rx]) => rx.test(name)) || [, '🔧'])[1];
