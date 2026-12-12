/* PayPrime B2C web app — Recharge · BBPS Bills · Gift Cards (demo, no real payments) */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const inr = n => { n = Number(n) || 0; return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IST_DT = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
const IST_D = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
const IST_M = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', year: 'numeric' });
const fmtDT = t => IST_DT.format(new Date(t)).replace(/\b(am|pm)\b/, m => m.toUpperCase()) + ' IST';
const fmtD = t => IST_D.format(new Date(t));
const DAY = 864e5;
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = (n, chars = '0123456789') => { const a = crypto.getRandomValues(new Uint32Array(n)); let o = ''; for (let i = 0; i < n; i++) o += chars[a[i] % chars.length]; return o; };
const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const UP = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const fmtMob = n => n.slice(0, 5) + ' ' + n.slice(5);
const maskTo = c => /^\d{10}$/.test(c) ? '+91 ' + c.slice(0, 2) + 'XXX XX' + c.slice(7) : c.replace(/^(.)(.*)(@.*)$/, (m, a, b, d) => a + '•'.repeat(Math.min(b.length, 5)) + d);
const reMob = /^[6-9]\d{9}$/, reEmail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- icons ---------- */
const ICONS = {
  mobile: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  dth: '<path d="M4.6 9.6a7.5 7.5 0 0 0 9.8 9.8z"/><path d="M9.5 14.5l3.8-3.8"/><circle cx="14.2" cy="9.8" r="1.2"/><path d="M15 4.2a5 5 0 0 1 4.8 4.8"/><path d="M15.2 1.8a7.5 7.5 0 0 1 7 7"/><path d="M6 21.5h7"/>',
  bolt: '<path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12l1-8z"/>',
  car: '<path d="M4 13.5l1.6-4.6A2 2 0 0 1 7.5 7.5h9a2 2 0 0 1 1.9 1.4l1.6 4.6"/><rect x="3" y="13.5" width="18" height="4.5" rx="1.5"/><path d="M5.5 18v2M18.5 18v2"/><path d="M7 15.8h.01M17 15.8h.01"/>',
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0"/><path d="M8.7 15.8a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19" r="1"/>',
  cylinder: '<path d="M9 2.5h6M10 2.5V5M14 2.5V5"/><rect x="6" y="5" width="12" height="16.5" rx="4"/><path d="M6 10.5h12M6 16h12"/>',
  flame: '<path d="M12 21.5c3.9 0 7-2.8 7-6.8 0-3-1.6-5.2-3.4-7.2-.4 1.6-1.4 2.7-2.6 3.2.3-3.3-1.2-6.2-4-8.2.2 3-1.6 5-3.2 6.9C4.6 10.9 5 12.4 5 14.7c0 4 3.1 6.8 7 6.8z"/>',
  drop: '<path d="M12 2.8s6.5 7.1 6.5 11.7a6.5 6.5 0 0 1-13 0C5.5 9.9 12 2.8 12 2.8z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6 15h4"/>',
  bank: '<path d="M3 9.5L12 4l9 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20.5h18"/>',
  shield: '<path d="M12 2.8l7.5 3v5.7c0 4.6-3.2 8.6-7.5 9.7-4.3-1.1-7.5-5.1-7.5-9.7V5.8z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.4"/>',
  building: '<path d="M4 21V8l8-5 8 5v13"/><path d="M2.5 21h19"/><path d="M9.5 21v-5h5v5"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5l-4.5-4.5"/>',
  gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v7.5h14V13M12 8v12.5"/><path d="M12 8c-1.5-3.5-5.5-4-5.5-1.5S10 8 12 8zM12 8c1.5-3.5 5.5-4 5.5-1.5S14 8 12 8z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  repeat: '<path d="M17 2.5l3 3-3 3"/><path d="M4 11.5v-1a5 5 0 0 1 5-5h11"/><path d="M7 21.5l-3-3 3-3"/><path d="M20 12.5v1a5 5 0 0 1-5 5H4"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  zap: '<path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12l1-8z"/>',
  wallet: '<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h12.5v3"/><rect x="3.5" y="8" width="17" height="12" rx="2.5"/><path d="M16 14h.01"/>',
  upi: '<path d="M7 4l5 16M12 4l5 16"/>',
  qr: '<rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><path d="M14.5 14.5h2v2h-2zM18.5 18.5h2v2h-2zM18.5 14.5h2M14.5 20.5h2"/>',
  send: '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>',
  self: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>',
  download: '<path d="M12 3.5v12M7 11l5 5 5-5"/><path d="M4 20.5h16"/>',
  orders: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.3-4.6L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.6L20 16"/><path d="M20 20.5V16h-4.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>'
};
const ic = (n, cls) => '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';
const bbpsMark = () => '<span class="bbps-mark"><b>B</b></span>';

/* ---------- data ---------- */
const CATS = [
  { id: 'prepaid', name: 'Mobile Prepaid', icon: 'mobile', t: '#EEF1FF', c: '#0000FE', kw: 'mobile recharge prepaid phone jio airtel vi bsnl' },
  { id: 'dth', name: 'DTH', icon: 'dth', t: '#FFF0E6', c: '#C2410C', kw: 'dth tv recharge tata play dish tv d2h sun direct airtel digital' },
  { id: 'electricity', name: 'Electricity', icon: 'bolt', t: '#FFF6D6', c: '#9A5800', kw: 'electricity power light bill pay' },
  { id: 'fastag', name: 'FASTag', icon: 'car', t: '#E6F6EE', c: '#0A7A43', kw: 'fastag toll vehicle car recharge' },
  { id: 'broadband', name: 'Broadband', icon: 'wifi', t: '#E8F1FF', c: '#1D5FD1', kw: 'broadband internet fiber wifi landline bill' },
  { id: 'lpg', name: 'LPG Cylinder', icon: 'cylinder', t: '#FFEDED', c: '#C00000', kw: 'lpg gas cylinder booking indane hp bharat bill' },
  { id: 'pipedgas', name: 'Piped Gas', icon: 'flame', t: '#FFF0E0', c: '#B45309', kw: 'piped gas png bill' },
  { id: 'water', name: 'Water', icon: 'drop', t: '#E4F5FA', c: '#0E7490', kw: 'water bill jal board' },
  { id: 'creditcard', name: 'Credit Card Bill', icon: 'card', t: '#F1EDFF', c: '#5B21B6', kw: 'credit card bill payment' },
  { id: 'loan', name: 'Loan EMI', icon: 'bank', t: '#ECEFFF', c: '#1E2AA8', kw: 'loan emi repayment bill' },
  { id: 'insurance', name: 'Insurance', icon: 'shield', t: '#E7F7F0', c: '#047857', kw: 'insurance premium lic policy bill' },
  { id: 'municipal', name: 'Municipal Tax', icon: 'building', t: '#F1F2F6', c: '#374151', kw: 'municipal property tax corporation bill' }
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const BILL = {
  electricity: { label: 'Electricity', fields: [{ k: 'num', label: 'Consumer Number', ph: 'Enter consumer / account number', demo: '511204389021', re: /^[A-Za-z0-9-]{6,16}$/ }], range: [640, 4850], idName: 'Consumer No.' },
  fastag: { label: 'FASTag', editable: true, fields: [{ k: 'num', label: 'Vehicle Number', ph: 'e.g. OD02AK4521', demo: 'OD02AK4521', re: /^[A-Za-z]{2}\d{1,2}[A-Za-z]{0,3}\d{3,4}$/, upper: 1 }], range: [300, 1500], idName: 'Vehicle No.', amtLabel: 'Suggested Recharge' },
  broadband: { label: 'Broadband', fields: [{ k: 'num', label: 'Account / Customer ID', ph: 'Enter account ID', demo: '7001289455', re: /^[A-Za-z0-9]{6,14}$/ }], range: [499, 1499], idName: 'Account ID' },
  lpg: { label: 'LPG Gas', fields: [{ k: 'num', label: 'Registered Mobile / LPG ID', ph: '10-digit mobile or 17-digit LPG ID', demo: '9437012345', re: /^\d{10}(\d{7})?$/ }], range: [853, 953], idName: 'LPG ID / Mobile', amtLabel: 'Cylinder Price' },
  pipedgas: { label: 'Piped Gas', fields: [{ k: 'num', label: 'Customer / BP Number', ph: 'Enter customer number', demo: '500041237865', re: /^\d{8,14}$/ }], range: [320, 1650], idName: 'BP No.' },
  water: { label: 'Water', fields: [{ k: 'num', label: 'Consumer / Connection No.', ph: 'Enter connection number', demo: 'WTR20419877', re: /^[A-Za-z0-9-]{6,16}$/, upper: 1 }], range: [180, 1200], idName: 'Connection No.' },
  creditcard: { label: 'Credit Card', editable: true, fields: [{ k: 'mob', label: 'Registered Mobile Number', ph: '10-digit mobile', demo: '9876543210', re: /^[6-9]\d{9}$/ }, { k: 'num', label: 'Last 4 Digits of Card', ph: 'XXXX', demo: '4821', re: /^\d{4}$/ }], range: [2400, 38500], idName: 'Card No.', amtLabel: 'Total Amount Due' },
  loan: { label: 'Loan EMI', fields: [{ k: 'num', label: 'Loan Account Number', ph: 'Enter loan account number', demo: 'LN00912384471', re: /^[A-Za-z0-9]{6,18}$/, upper: 1 }], range: [2150, 24800], idName: 'Loan A/c No.', amtLabel: 'EMI Due' },
  insurance: { label: 'Insurance', fields: [{ k: 'num', label: 'Policy Number', ph: 'Enter policy number', demo: '458971236', re: /^[A-Za-z0-9]{6,16}$/ }], range: [1850, 32000], idName: 'Policy No.', amtLabel: 'Premium Due' },
  municipal: { label: 'Municipal Tax', fields: [{ k: 'num', label: 'Property ID / Assessment No.', ph: 'Enter property ID', demo: 'BMC-PT-204587', re: /^[A-Za-z0-9-]{5,20}$/, upper: 1 }], range: [1200, 18500], idName: 'Property ID', amtLabel: 'Tax Due' }
};
const BILLERS_RAW = {
  electricity: [['TP Central Odisha Distribution Ltd (TPCODL)', 'Odisha', 'TPC'], ['TP Southern Odisha Distribution Ltd (TPSODL)', 'Odisha', 'TPS'], ['TP Western Odisha Distribution Ltd (TPWODL)', 'Odisha', 'TPW'], ['TP Northern Odisha Distribution Ltd (TPNODL)', 'Odisha', 'TPN'], ['Tata Power - Mumbai', 'Maharashtra', 'TP'], ['Adani Electricity Mumbai Ltd', 'Maharashtra', 'AEM'], ['MSEDCL - Maharashtra', 'Maharashtra', 'MSE'], ['BESCOM - Bengaluru', 'Karnataka', 'BES'], ['BSES Rajdhani Power Ltd', 'Delhi NCR', 'BRP'], ['BSES Yamuna Power Ltd', 'Delhi NCR', 'BYP'], ['Tata Power-DDL', 'Delhi NCR', 'DDL'], ['CESC Limited', 'West Bengal', 'CES'], ['TANGEDCO - Tamil Nadu', 'Tamil Nadu', 'TNE']],
  fastag: [['HDFC Bank FASTag', 'All India', 'HDF'], ['ICICI Bank FASTag', 'All India', 'ICI'], ['SBI FASTag', 'All India', 'SBI'], ['Axis Bank FASTag', 'All India', 'AXS'], ['Kotak Mahindra Bank FASTag', 'All India', 'KMB'], ['IDFC FIRST Bank FASTag', 'All India', 'IDF'], ['Bank of Baroda FASTag', 'All India', 'BOB'], ['Airtel Payments Bank FASTag', 'All India', 'APB']],
  broadband: [['JioFiber', 'All India', 'JF'], ['Airtel Xstream Fiber', 'All India', 'AXF'], ['ACT Fibernet', 'All India', 'ACT'], ['BSNL Bharat Fiber', 'All India', 'BBF'], ['Hathway Broadband', 'All India', 'HW'], ['Excitel Broadband', 'All India', 'EXC'], ['Tata Play Fiber', 'All India', 'TPF']],
  lpg: [['Indane Gas (Indian Oil)', 'All India', 'IOC'], ['HP Gas (HPCL)', 'All India', 'HP'], ['Bharat Gas (BPCL)', 'All India', 'BPC']],
  pipedgas: [['Mahanagar Gas Ltd (MGL)', 'Maharashtra', 'MGL'], ['Indraprastha Gas Ltd (IGL)', 'Delhi NCR', 'IGL'], ['Adani Total Gas Ltd', 'All India', 'ATG'], ['Gujarat Gas Ltd', 'Gujarat', 'GGL'], ['GAIL Gas Ltd', 'All India', 'GAI']],
  water: [['Delhi Jal Board', 'Delhi NCR', 'DJB'], ['BWSSB - Bengaluru', 'Karnataka', 'BWS'], ['MCGM Water - Mumbai', 'Maharashtra', 'MCG'], ['PHEO - Odisha', 'Odisha', 'PHE'], ['Pune Municipal Corporation - Water', 'Maharashtra', 'PMC']],
  creditcard: [['HDFC Bank Credit Card', 'All India', 'HDF'], ['ICICI Bank Credit Card', 'All India', 'ICI'], ['SBI Card', 'All India', 'SBI'], ['Axis Bank Credit Card', 'All India', 'AXS'], ['Kotak Mahindra Credit Card', 'All India', 'KMB'], ['IDFC FIRST Credit Card', 'All India', 'IDF'], ['AU Small Finance Credit Card', 'All India', 'AU'], ['RBL Bank Credit Card', 'All India', 'RBL']],
  loan: [['Bajaj Finance Ltd', 'All India', 'BFL'], ['HDFC Bank Retail Loans', 'All India', 'HDF'], ['Tata Capital', 'All India', 'TCL'], ['Muthoot Finance', 'All India', 'MF'], ['L&T Finance', 'All India', 'LTF'], ['Home Credit India', 'All India', 'HCI']],
  insurance: [['LIC of India', 'All India', 'LIC'], ['HDFC Life Insurance', 'All India', 'HDL'], ['ICICI Prudential Life', 'All India', 'IPL'], ['SBI Life Insurance', 'All India', 'SBL'], ['Axis Max Life Insurance', 'All India', 'MAX'], ['Star Health Insurance', 'All India', 'STH']],
  municipal: [['BBMP Property Tax - Bengaluru', 'Karnataka', 'BBM'], ['MCGM Property Tax - Mumbai', 'Maharashtra', 'MCG'], ['Bhubaneswar Municipal Corporation', 'Odisha', 'BMC'], ['Cuttack Municipal Corporation', 'Odisha', 'CMC'], ['MCD Property Tax - Delhi', 'Delhi NCR', 'MCD']]
};
const PALETTE = ['#0000FE', '#C00000', '#0A7A43', '#5B21B6', '#B45309', '#0E7490', '#1E2AA8', '#BE185D', '#374151', '#9D174D'];
const BILLERS = {};
Object.keys(BILLERS_RAW).forEach(cat => { BILLERS[cat] = BILLERS_RAW[cat].map((b, i) => ({ id: cat + '-' + i, cat, name: b[0], region: b[1], ab: b[2], col: PALETTE[hash(b[0]) % PALETTE.length] })); });
const BILLER_BY_ID = {};
Object.values(BILLERS).flat().forEach(b => { BILLER_BY_ID[b.id] = b; });
const bLogo = (b, cls) => '<span class="' + (cls || 'b-logo') + '" style="background:' + b.col + '">' + esc(b.ab) + '</span>';

const OPS = { jio: { name: 'Jio', bg: '#0F3CC9', ab: 'Jio' }, airtel: { name: 'Airtel', bg: '#E40000', ab: 'A' }, vi: { name: 'Vi', bg: 'linear-gradient(135deg,#EE2A24,#F7A21B)', ab: 'Vi' }, bsnl: { name: 'BSNL', bg: '#1B6FB5', ab: 'B' } };
const DTH_OPS = { tataplay: { name: 'Tata Play', bg: 'linear-gradient(135deg,#5A1E96,#E1288C)', ab: 'TP' }, airteldth: { name: 'Airtel Digital TV', bg: '#E40000', ab: 'A' }, dishtv: { name: 'Dish TV', bg: '#E2520F', ab: 'D' }, sundirect: { name: 'Sun Direct', bg: '#F7B500', fg: '#3A1F00', ab: 'S' }, d2h: { name: 'd2h', bg: '#1B3E8F', ab: 'd2h' } };
const CIRCLES = ['Odisha', 'Maharashtra & Goa', 'Mumbai', 'Delhi NCR', 'Karnataka', 'Tamil Nadu', 'Kerala', 'Andhra Pradesh & Telangana', 'West Bengal', 'Kolkata', 'Gujarat', 'UP East', 'UP West', 'Bihar & Jharkhand', 'Rajasthan', 'Madhya Pradesh', 'Punjab', 'Haryana', 'Assam', 'North East'];
const opLogo = (id, dth) => { const o = (dth ? DTH_OPS : OPS)[id]; return '<span class="op-logo" style="background:' + o.bg + ';color:' + (o.fg || '#fff') + '">' + o.ab + '</span>'; };

const PLANS = {
  'Popular': [
    { p: 299, v: '28 days', d: '1.5 GB/day', tag: 'Best Seller', b: ['Unlimited calls', '100 SMS/day', '{app}'] },
    { p: 349, v: '28 days', d: '2 GB/day', tag: 'Most Popular', b: ['Unlimited 5G', '100 SMS/day', '{ott} Mobile'] },
    { p: 239, v: '22 days', d: '1.5 GB/day', b: ['Unlimited calls', '100 SMS/day'] },
    { p: 666, v: '84 days', d: '1.5 GB/day', tag: 'Value Pack', b: ['Unlimited calls', '100 SMS/day', '{app}'] },
    { p: 899, v: '90 days', d: '2 GB/day + 20 GB', tag: 'Trending', b: ['Unlimited 5G', '{ott} 3 months'] },
    { p: 2999, v: '365 days', d: '2.5 GB/day', tag: 'Annual', b: ['Unlimited 5G', '{ott} 1 year', '{app}'] }
  ],
  'Unlimited 5G': [
    { p: 349, v: '28 days', d: '2 GB/day', b: ['Unlimited 5G', '100 SMS/day'] },
    { p: 399, v: '28 days', d: '2.5 GB/day', b: ['Unlimited 5G', '100 SMS/day', '{app}'] },
    { p: 449, v: '28 days', d: '3 GB/day', tag: 'Max Data', b: ['Unlimited 5G', '{ott} Mobile'] },
    { p: 629, v: '56 days', d: '2 GB/day', b: ['Unlimited 5G', '100 SMS/day'] },
    { p: 859, v: '84 days', d: '2 GB/day', tag: 'Popular', b: ['Unlimited 5G', '{app}'] },
    { p: 1199, v: '84 days', d: '3 GB/day', b: ['Unlimited 5G', '{ott} 3 months'] }
  ],
  'Data': [
    { p: 19, v: '1 day', d: '1 GB', c: '—', b: ['Data add-on', 'Needs active plan'] },
    { p: 29, v: '2 days', d: '2 GB', c: '—', b: ['Data add-on'] },
    { p: 69, v: '7 days', d: '6 GB', c: '—', b: ['Data add-on'] },
    { p: 139, v: '7 days', d: '12 GB', c: '—', b: ['Data add-on'] },
    { p: 219, v: '30 days', d: '30 GB', c: '—', b: ['Data pack'] },
    { p: 359, v: '30 days', d: '50 GB', c: '—', tag: 'Work from Home', b: ['Data pack', 'High-speed'] }
  ],
  'Annual': [
    { p: 1899, v: '336 days', d: '24 GB total', b: ['Unlimited calls', '3600 SMS'] },
    { p: 2999, v: '365 days', d: '2.5 GB/day', tag: 'Best Value', b: ['Unlimited 5G', '{ott} 1 year'] },
    { p: 3599, v: '365 days', d: '2.5 GB/day', b: ['Unlimited 5G', '100 SMS/day', '{app}'] },
    { p: 3999, v: '365 days', d: '2.5 GB/day', tag: 'Sports', b: ['Unlimited 5G', 'FanCode 1 year', '{ott} 1 year'] }
  ],
  'Entertainment': [
    { p: 175, v: '28 days', d: '10 GB', c: '—', tag: 'OTT Pack', b: ['10+ OTT apps', '{ott}'] },
    { p: 448, v: '28 days', d: '2 GB/day', b: ['{ott}', 'SonyLIV', 'ZEE5', 'Unlimited 5G'] },
    { p: 1049, v: '84 days', d: '2 GB/day', tag: 'Prime', b: ['Prime Video Lite', '{ott}'] },
    { p: 1299, v: '84 days', d: '2 GB/day', tag: 'Netflix', b: ['Netflix Mobile', 'Unlimited 5G'] }
  ]
};
const OTT = { jio: 'JioHotstar', airtel: 'Xstream Play', vi: 'Vi Movies & TV', bsnl: 'BSNL Cinema+' };
const APP = { jio: 'JioAICloud', airtel: 'Apple Music', vi: 'Binge All Night', bsnl: 'BSNL Tunes' };
const plansFor = (op, tab) => (PLANS[tab] || []).map(pl => {
  let p = pl.p, b = pl.b.map(x => x.replace('{ott}', OTT[op]).replace('{app}', APP[op]));
  if (op === 'bsnl') { p = Math.max(18, Math.round(p * 0.8 / 10) * 10 - 3); b = b.map(x => x === 'Unlimited 5G' ? 'Unlimited 4G' : x); }
  return Object.assign({}, pl, { p, b });
});
const DTH_PACKS = {
  'Popular': [{ p: 299, v: '1 month', name: 'Hindi Smart Value', ch: '230+', q: 'SD', tag: 'Best Seller', b: ['25 HD channels', 'Kids & News'] }, { p: 399, v: '1 month', name: 'Family Mega Pack', ch: '280+', q: 'SD+HD', tag: 'Popular', b: ['Movies', 'Sports', 'Kids'] }, { p: 249, v: '1 month', name: 'Hindi Basic', ch: '180+', q: 'SD', b: ['GEC', 'News'] }, { p: 499, v: '1 month', name: 'Super Family HD', ch: '300+', q: 'HD', b: ['All HD', 'Sports'] }],
  'HD Packs': [{ p: 449, v: '1 month', name: 'Hindi HD Value', ch: '240+', q: 'HD', b: ['60 HD channels'] }, { p: 599, v: '1 month', name: 'Mega HD Premium', ch: '320+', q: 'HD', tag: 'Premium', b: ['All HD', 'English Movies'] }, { p: 749, v: '1 month', name: 'Ultimate 4K', ch: '340+', q: '4K', b: ['4K content', 'All sports'] }],
  'Sports': [{ p: 349, v: '1 month', name: 'Cricket Plus', ch: '210+', q: 'SD+HD', tag: 'Cricket', b: ['Star Sports', 'Sony Sports'] }, { p: 529, v: '1 month', name: 'Sports Mega HD', ch: '260+', q: 'HD', b: ['All sports HD'] }],
  'Regional': [{ p: 279, v: '1 month', name: 'Odia Value Pack', ch: '190+', q: 'SD', tag: 'Odia', b: ['Colors Odia', 'Zee Sarthak', 'Tarang'] }, { p: 319, v: '1 month', name: 'Marathi Family', ch: '210+', q: 'SD', b: ['Marathi GEC', 'News'] }, { p: 349, v: '1 month', name: 'Kannada Value HD', ch: '220+', q: 'HD', b: ['Kannada HD'] }, { p: 299, v: '1 month', name: 'Tamil Value', ch: '200+', q: 'SD', b: ['Tamil GEC', 'Movies'] }],
  'Long Term': [{ p: 1699, v: '6 months', name: 'Hindi Smart Value · 6M', ch: '230+', q: 'SD', tag: 'Save ₹95', b: ['1 month free'] }, { p: 2999, v: '12 months', name: 'Family Mega · 12M', ch: '280+', q: 'SD+HD', tag: 'Save ₹1,789', b: ['2 months free'] }, { p: 4999, v: '12 months', name: 'Super Family HD · 12M', ch: '300+', q: 'HD', b: ['2 months free', 'HD'] }]
};

const GC = [
  { id: 'amazon', name: 'Amazon Pay', cat: 'Shopping', disc: 3, up: 0, g: 'linear-gradient(135deg,#131A22 0%,#232F3E 55%,#37475A 100%)', wm: 'amazon<span style="color:#FF9900">pay</span>', ws: 'font-family:Arial,Helvetica,sans-serif;font-weight:800;letter-spacing:-.03em', about: 'Spend across Amazon.in on millions of products, recharges and bill payments.' },
  { id: 'flipkart', name: 'Flipkart', cat: 'Shopping', disc: 4, up: 1, g: 'linear-gradient(135deg,#2874F0,#0B57D0)', wm: 'Flipkart<span style="color:#FFE11B">.</span>', ws: 'font-style:italic;font-weight:900', about: 'Shop mobiles, electronics, fashion and groceries on Flipkart.' },
  { id: 'swiggy', name: 'Swiggy', cat: 'Food & Dining', disc: 8, up: 1, g: 'linear-gradient(135deg,#FF7A1A,#E24A00)', wm: 'swiggy', ws: 'font-weight:900;letter-spacing:-.02em', about: 'Order food, Instamart groceries and Dineout on Swiggy.' },
  { id: 'zomato', name: 'Zomato', cat: 'Food & Dining', disc: 6, up: 0, g: 'linear-gradient(135deg,#E23744,#B81B2A)', wm: 'zomato', ws: 'font-style:italic;font-weight:900;letter-spacing:-.03em', about: 'Food delivery and dining out across 800+ cities.' },
  { id: 'myntra', name: 'Myntra', cat: 'Fashion', disc: 7, up: 1, g: 'linear-gradient(135deg,#FF3F6C,#D9157A 55%,#F06A2E)', wm: 'Myntra', ws: 'font-weight:900', about: 'Fashion, beauty and lifestyle from 6,000+ brands.' },
  { id: 'uber', name: 'Uber', cat: 'Travel', disc: 5, up: 0, g: 'linear-gradient(135deg,#000000,#2B2B2B)', wm: 'Uber', ws: 'font-weight:600;letter-spacing:-.02em', about: 'Pay for Uber rides and Uber Eats.' },
  { id: 'bms', name: 'BookMyShow', cat: 'Entertainment', disc: 10, up: 1, g: 'linear-gradient(135deg,#F84464,#C4242B)', wm: 'book<b style="font-weight:900">my</b>show', ws: 'font-weight:500;font-size:21px', about: 'Movies, concerts, plays and live events.' },
  { id: 'gplay', name: 'Google Play', cat: 'Gaming & Apps', disc: 3, up: 1, g: 'linear-gradient(135deg,#0B8043,#1A73E8 70%,#174EA6)', wm: 'Google Play', ws: 'font-weight:650', about: 'Apps, games, in-app items, books and more on Google Play.' },
  { id: 'nykaa', name: 'Nykaa', cat: 'Fashion', disc: 6, up: 1, g: 'linear-gradient(135deg,#FC2779,#C90057)', wm: 'NYKAA', ws: 'font-weight:900;letter-spacing:.06em', about: 'Beauty, skincare, makeup and fashion.' },
  { id: 'dominos', name: "Domino's", cat: 'Food & Dining', disc: 10, up: 0, g: 'linear-gradient(135deg,#006491,#0A3F63)', wm: "Domino's<span style=\"color:#FF5A6B\"> •</span>", ws: 'font-weight:900', about: "Pizzas, sides and desserts at 1,900+ Domino's outlets." },
  { id: 'croma', name: 'Croma', cat: 'Shopping', disc: 4, up: 1, g: 'linear-gradient(135deg,#0E0E0E,#1D2B2A)', wm: '<span style="color:#12DAA8">croma</span>', ws: 'font-weight:800', about: 'Electronics and appliances at Croma stores and online.' },
  { id: 'rupay', name: 'RuPay Gift Card', cat: 'Shopping', disc: 2, up: 0, g: 'linear-gradient(135deg,#0E2A6B,#1B3F99 60%,#D9621C 140%)', wm: 'RuPay<span style="color:#F7913D"> ›</span>', ws: 'font-style:italic;font-weight:900', about: 'Prepaid RuPay gift card accepted at millions of merchants.' },
  { id: 'mmt', name: 'MakeMyTrip', cat: 'Travel', disc: 6, up: 1, g: 'linear-gradient(135deg,#0A2A66,#1350B8)', wm: 'make<span style="color:#FF7A80">my</span>trip', ws: 'font-weight:800;font-size:21px', about: 'Flights, hotels, holidays and buses.' },
  { id: 'pvr', name: 'PVR INOX', cat: 'Entertainment', disc: 8, up: 1, g: 'linear-gradient(135deg,#141414,#2E2E2E)', wm: '<span style="color:#FFD100">PVR</span> INOX', ws: 'font-weight:900', about: 'Movie tickets and F&B at PVR INOX cinemas.' },
  { id: 'ajio', name: 'AJIO', cat: 'Fashion', disc: 8, up: 1, g: 'linear-gradient(135deg,#2C4152,#17242F)', wm: 'AJIO', ws: 'font-weight:300;letter-spacing:.2em', about: 'Curated fashion and lifestyle.' },
  { id: 'xbox', name: 'Xbox', cat: 'Gaming & Apps', disc: 5, up: 0, g: 'linear-gradient(135deg,#107C10,#0B5A0B)', wm: 'XBOX', ws: 'font-weight:900;letter-spacing:.08em', about: 'Games, Game Pass and add-ons on Xbox.' }
];
GC.forEach(b => { b.min = 100; b.max = 10000; b.valid = '12 months'; });
const GC_BY_ID = Object.fromEntries(GC.map(b => [b.id, b]));
const GC_CATS = ['All', 'Shopping', 'Food & Dining', 'Travel', 'Entertainment', 'Fashion', 'Gaming & Apps'];
const discLabel = b => (b.up ? 'Up to ' : 'Flat ') + b.disc + '% OFF';
const gcLogo = b => '<span class="lg mini-v" style="--g:' + b.g + '"><span style="' + b.ws + ';font-size:10px;white-space:nowrap;overflow:hidden;max-width:40px">' + b.wm.replace(/font-size:\d+px;?/g, '') + '</span></span>';
const NAMES = ['Rahul Mohanty', 'Priya Sharma', 'Ananya Das', 'Sanjay Patnaik', 'Mohammed Arif', 'Sneha Kulkarni', 'Amit Verma', 'Kavya Reddy', 'Suresh Nayak', 'Fatima Shaikh', 'Rohan Mehta', 'Deepika Iyer'];
const WALLET_BAL = 1250;

/* ---------- state ---------- */
const S = {
  view: 'home',
  rc: { mode: 'prepaid', num: '', op: 'jio', circle: 'Odisha', manualOp: false, tab: 'Popular', dop: 'tataplay', sub: '', dtab: 'Popular', pq: '', list: [], post: null, postLoading: false },
  bill: { cat: 'electricity', biller: null, q: '', vals: {}, fetched: null, loading: false },
  gift: { cat: 'All', q: '' },
  gc: null, order: null, promo: null, promoErr: '',
  pay: { m: 'upi', app: 'gpay', bank: '' },
  user: store.get('pp_user', null),
  cashback: store.get('pp_cb', 120),
  orders: [], ofilter: 'All', lastContact: store.get('pp_contact', ''),
  processing: false
};

/* ---------- toast ---------- */
let toastT;
function toast(msg, err) {
  const t = $('#toast');
  t.className = 'toast' + (err ? ' err' : '');
  t.innerHTML = ic(err ? 'alert' : 'check') + '<span>' + esc(msg) + '</span>';
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- sheets ---------- */
let lastFocus = null;
function openSheet(id) {
  const o = $('#' + id); if (!o) return;
  if (!$('.overlay.open')) lastFocus = document.activeElement;
  o.classList.add('open'); o.setAttribute('aria-hidden', 'false');
  document.body.classList.add('locked');
  const b = $('.sheet-body', o); if (b) b.scrollTop = 0;
  setTimeout(() => { const sh = $('.sheet', o); if (sh && !o.contains(document.activeElement)) sh.focus({ preventScroll: true }); }, 60);
}
function closeSheet(id) {
  if (S.processing && id === 'coSheet') return;
  const o = $('#' + id); if (!o) return;
  o.classList.remove('open'); o.setAttribute('aria-hidden', 'true');
  if (!$('.overlay.open')) { document.body.classList.remove('locked'); if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
}
$$('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeSheet(o.id); }));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const open = $$('.overlay.open'); if (open.length) closeSheet(open[open.length - 1].id); $('#acctMenu').classList.remove('open'); }
});

/* ---------- routing ---------- */
const VIEWS = ['home', 'recharge', 'bills', 'gift', 'orders'];
const TITLES = { home: 'PayPrime — Recharge, Pay Bills & Buy Gift Cards Instantly', recharge: 'Mobile & DTH Recharge · PayPrime', bills: 'Pay Bills on BBPS · PayPrime', gift: 'Gift Cards with Instant Discounts · PayPrime', orders: 'Orders & Receipts · PayPrime' };
function go(h) { if (location.hash === h) route(); else location.hash = h; }
function route() {
  const parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
  let v = VIEWS.includes(parts[0]) ? parts[0] : 'home';
  if (v === 'recharge') { const m = ['prepaid', 'postpaid', 'dth'].includes(parts[1]) ? parts[1] : S.rc.mode; S.rc.mode = m; renderRc(); }
  if (v === 'bills') { const c = BILL[parts[1]] ? parts[1] : S.bill.cat; if (c !== S.bill.cat) { S.bill.cat = c; S.bill.biller = null; S.bill.fetched = null; S.bill.vals = {}; S.bill.q = ''; } renderBills(); }
  if (v === 'gift') renderGiftStore();
  if (v === 'orders') renderOrders();
  if (v === 'home') renderRepeat();
  const changed = S.view !== v;
  $$('.view').forEach(el => el.classList.toggle('active', el.id === 'v-' + v));
  $$('[data-nav]').forEach(a => { const on = a.dataset.nav === v; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (changed) window.scrollTo(0, 0);
  S.view = v; document.title = TITLES[v];
}
window.addEventListener('hashchange', route);

/* ---------- home ---------- */
const tileHTML = c => '<button class="tile" data-cat="' + c.id + '" style="--t:' + c.t + ';--c:' + c.c + '"><span class="tile-ico">' + ic(c.icon) + '</span><span>' + c.name + '</span></button>';
function vcard(b, big) {
  return `<div class="vcard${big ? ' big' : ''}" style="--g:${b.g}"><div class="vbot"><span class="vtype">Gift Card</span><span class="chipx"></span></div><div class="wm" style="${b.ws}">${b.wm}</div><div class="vbot"><span>${esc(b.cat)}</span><span class="vvalid">Valid ${b.valid}</span></div></div>`;
}
const gcItem = b => `<article class="gc" data-gc="${b.id}">${vcard(b)}<span class="disc-pill">${discLabel(b)}</span><div class="gc-meta"><div><b>${esc(b.name)}</b><small>₹100 – ₹10,000 · Instant</small></div><button class="buy-btn" data-gc="${b.id}" aria-label="Buy ${esc(b.name)} gift card">Buy</button></div></article>`;
function renderHome() {
  $('#tiles').innerHTML = CATS.map(tileHTML).join('');
  $('#trendRow').innerHTML = GC.slice(0, 12).map(gcItem).join('');
  renderRepeat();
}
function renderRepeat() {
  const el = $('#repeatRow'); if (!el) return;
  el.innerHTML = S.orders.slice(0, 4).map(r => `<div class="rep">${r.logo}<div><b>${esc(r.title)}</b><small>${esc(r.sub)}</small></div><button class="mini-btn pri" data-repeat="${r.id}" aria-label="Repeat ${esc(r.title)}">${ic('repeat')}${inr(r.face - (r.disc || 0))}</button></div>`).join('');
}

/* ---------- recharge ---------- */
function detectOp(num) {
  const p4 = num.slice(0, 4);
  if (['9437', '9438', '9439', '9040'].includes(p4)) return { op: 'bsnl', circle: 'Odisha' };
  if (['7008', '8018', '6370', '7894'].includes(p4)) return { op: 'jio', circle: 'Odisha' };
  if (['9876', '9820', '9930'].includes(p4)) return { op: 'airtel', circle: 'Mumbai' };
  const h = hash(num.slice(0, 5));
  return { op: ['jio', 'airtel', 'vi', 'bsnl'][h % 4], circle: h % 3 === 0 ? 'Odisha' : CIRCLES[h % CIRCLES.length] };
}
function renderRc() {
  const m = S.rc.mode, f = $('#rcForm');
  $$('#rcSeg button').forEach(b => { const on = b.dataset.rcmode === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if (m === 'dth') {
    f.innerHTML = `<h2 class="fc-title">DTH Recharge</h2><p class="fc-sub">Choose operator, enter Subscriber ID and pick a pack</p>
      <div class="op-row op-5" id="dthOps">${Object.keys(DTH_OPS).map(k => `<button class="op${S.rc.dop === k ? ' on' : ''}" data-dop="${k}" aria-pressed="${S.rc.dop === k}">${opLogo(k, true)}<span>${DTH_OPS[k].name}</span></button>`).join('')}</div>
      <label class="field" id="fSub"><span>Subscriber ID / Registered Mobile</span><input class="input" id="dthSub" inputmode="numeric" maxlength="11" placeholder="Enter 10–11 digit Subscriber ID" value="${esc(S.rc.sub)}" autocomplete="off"><em class="err-msg">Enter a valid Subscriber ID (10–11 digits)</em></label>
      <div class="chips-line"><button class="chip" data-act="demo-dth">${ic('zap')}Try demo ID</button></div>
      <div id="dthInfo"></div>
      <div class="amt-box"><span>Know your recharge amount?</span><div class="amt-row"><label class="input-group"><span class="pre">₹</span><input id="rcAmt" inputmode="numeric" maxlength="5" placeholder="Enter amount" aria-label="Amount"></label><button class="btn btn-primary" data-act="rc-amt">Recharge</button></div></div>`;
    renderDthInfo();
  } else {
    const pre = m === 'prepaid';
    f.innerHTML = `<h2 class="fc-title">${pre ? 'Mobile Recharge' : 'Postpaid Bill Payment'}</h2><p class="fc-sub">${pre ? 'Operator & circle are auto-detected from your number' : 'Fetch & pay your postpaid bill instantly on BBPS'}</p>
      <label class="field" id="fNum"><span>Mobile Number</span><div class="input-group"><span class="pre">+91</span><input id="rcNum" inputmode="numeric" maxlength="10" autocomplete="tel-national" placeholder="Enter 10-digit mobile number" value="${esc(S.rc.num)}"></div><em class="err-msg">Enter a valid 10-digit mobile number</em></label>
      <div class="detect-line" id="rcDetect"></div>
      <div class="field"><span class="flabel">Operator</span><div class="op-row" id="rcOps"></div></div>
      ${pre ? `<label class="field"><span>Circle</span><select class="input" id="rcCircle">${CIRCLES.map(c => `<option${c === S.rc.circle ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
      <div class="amt-box"><span>Know your recharge amount?</span><div class="amt-row"><label class="input-group"><span class="pre">₹</span><input id="rcAmt" inputmode="numeric" maxlength="5" placeholder="Enter amount" aria-label="Amount"></label><button class="btn btn-primary" data-act="rc-amt">Recharge</button></div></div>`
      : `<button class="btn btn-primary btn-block" data-act="post-fetch">Fetch Bill</button><div class="chips-line" style="margin-top:12px"><button class="chip" data-act="demo-post">${ic('zap')}Try demo number</button></div>`}`;
    renderOps(); renderDetect();
  }
  renderPlans();
}
function renderOps() {
  const el = $('#rcOps'); if (!el) return;
  el.innerHTML = Object.keys(OPS).map(k => `<button class="op${S.rc.op === k ? ' on' : ''}" data-op="${k}" aria-pressed="${S.rc.op === k}">${opLogo(k)}<span>${OPS[k].name}</span></button>`).join('');
}
function renderDetect() {
  const el = $('#rcDetect'); if (!el) return;
  el.innerHTML = S.rc.num.length === 10 ? `<span class="detect">${ic('check')}${S.rc.manualOp ? 'Selected' : 'Auto-detected'}: <b>${OPS[S.rc.op].name}${S.rc.mode === 'prepaid' ? ' · ' + esc(S.rc.circle) : ' Postpaid'}</b></span>` : 'Enter your number to auto-detect operator';
}
function renderDthInfo() {
  const el = $('#dthInfo'); if (!el) return;
  const s = S.rc.sub;
  if (!/^\d{10,11}$/.test(s)) { el.innerHTML = ''; return; }
  const h = hash(s + S.rc.dop);
  el.innerHTML = `<div class="dth-info"><b>${ic('check').replace('<svg', '<svg style="width:15px;height:15px;display:inline;vertical-align:-2px;color:#0A8048"')} ${NAMES[h % NAMES.length]}</b><div class="di-row"><span>Current pack</span><span>${['Hindi Smart Value', 'Family Mega Pack', 'Odia Value Pack'][h % 3]}</span></div><div class="di-row"><span>Balance · Next due</span><span>${inr(h % 90 + 12)} · ${fmtD(Date.now() + (h % 9 + 2) * DAY)}</span></div></div>`;
}
function currentPlans() {
  const dth = S.rc.mode === 'dth';
  let list = dth ? DTH_PACKS[S.rc.dtab] : plansFor(S.rc.op, S.rc.tab);
  const q = S.rc.pq.trim().toLowerCase().replace(/[₹,\s]/g, '');
  if (q) list = list.filter(p => String(p.p).includes(q) || (p.b.join(' ') + ' ' + p.d + ' ' + (p.name || '') + ' ' + p.v).toLowerCase().replace(/\s/g, '').includes(q));
  S.rc.list = list; return list;
}
function planGridHTML() {
  const dth = S.rc.mode === 'dth', list = currentPlans();
  if (!list.length) return `<div class="empty" style="grid-column:1/-1"><div class="ei">${ic('search')}</div><b>No plans match “${esc(S.rc.pq)}”</b>Try another amount or benefit</div>`;
  return list.map((p, i) => `<button class="plan" data-plan="${i}" style="animation-delay:${i * 30}ms">
    <div class="plan-top"><span class="plan-price">₹${p.p.toLocaleString('en-IN')}</span>${p.tag ? `<span class="plan-tag">${esc(p.tag)}</span>` : ''}</div>
    ${dth ? `<div style="font-weight:750;font-size:14px;margin-top:-4px">${esc(p.name)}</div><div class="plan-stats"><div><small>Validity</small><b>${p.v}</b></div><div><small>Channels</small><b>${p.ch}</b></div><div><small>Quality</small><b>${p.q}</b></div></div>`
      : `<div class="plan-stats"><div><small>Validity</small><b>${p.v}</b></div><div><small>Data</small><b>${p.d}</b></div><div><small>Calls</small><b>${p.c || 'Unlimited'}</b></div></div>`}
    <div class="plan-ben">${p.b.map(x => `<span>${esc(x)}</span>`).join('')}</div>
    <div class="plan-foot"><span>${dth ? 'Instant activation' : 'Instant recharge · No fee'}</span><span class="go">Select ${ic('chev')}</span></div></button>`).join('');
}
function renderPlans() {
  const el = $('#rcPlans'), m = S.rc.mode;
  if (m === 'postpaid') { el.innerHTML = postpaidPanel(); return; }
  const dth = m === 'dth', tabs = Object.keys(dth ? DTH_PACKS : PLANS), cur = dth ? S.rc.dtab : S.rc.tab;
  const opname = dth ? DTH_OPS[S.rc.dop].name : OPS[S.rc.op].name;
  currentPlans();
  el.innerHTML = `<div class="pl-head"><div class="pl-title">${dth ? opLogo(S.rc.dop, true) : opLogo(S.rc.op)}<div><h2>${dth ? 'DTH Packs' : 'Browse Plans'}</h2><p>${opname}${dth ? '' : ' Prepaid · ' + esc(S.rc.circle)}</p></div></div>
    <label class="search-field sm">${ic('search')}<span class="sr">Search plans</span><input id="planQ" type="search" placeholder="Search ₹ or benefit" value="${esc(S.rc.pq)}" autocomplete="off"></label></div>
    <div class="tabs" role="tablist">${tabs.map(t => `<button role="tab" aria-selected="${t === cur}" class="${t === cur ? 'on' : ''}" data-ptab="${t}">${t}</button>`).join('')}</div>
    <div class="plans" id="planGrid">${planGridHTML()}</div>`;
}
function postpaidPanel() {
  if (S.rc.postLoading) return fetchingHTML(OPS[S.rc.op].name + ' Postpaid');
  if (S.rc.post) return billCardHTML(S.rc.post, 'post');
  return `<div class="empty"><div class="ei">${ic('mobile')}</div><b>Fetch your postpaid bill</b>Enter your number and tap <b style="display:inline">Fetch Bill</b> to see the amount due.<div class="bill-steps" style="text-align:left"><div><b>1</b>Enter postpaid number</div><div><b>2</b>Fetch bill on BBPS</div><div><b>3</b>Pay &amp; get instant receipt</div></div></div>`;
}
function setErr(id, on) { const f = $('#' + id); if (!f) return; f.classList.toggle('has-err', on); if (on) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); } }
function validNum() { const ok = reMob.test(S.rc.num); setErr('fNum', !ok); if (!ok) { const i = $('#rcNum'); if (i) i.focus(); toast('Enter a valid 10-digit mobile number first', true); } return ok; }
function validSub() { const ok = /^\d{10,11}$/.test(S.rc.sub); setErr('fSub', !ok); if (!ok) { const i = $('#dthSub'); if (i) i.focus(); toast('Enter a valid Subscriber ID first', true); } return ok; }
function rechargeOrder(p) {
  if (S.rc.mode === 'dth') {
    if (!validSub()) return;
    const o = DTH_OPS[S.rc.dop];
    openCheckout({ kind: 'recharge', title: o.name + ' DTH Recharge', sub: (p.name || 'Recharge') + ' · ' + p.v, face: p.p, disc: 0, logo: opLogo(S.rc.dop, true).replace('op-logo', 'op-logo lg'),
      lines: [['Subscriber ID', S.rc.sub], ['Operator', o.name], ['Pack', (p.name || 'Custom amount') + ' · ' + p.v]], meta: { mode: 'dth', op: S.rc.dop, sub: S.rc.sub, plan: p }, contact: '' });
  } else {
    if (!validNum()) return;
    const o = OPS[S.rc.op];
    openCheckout({ kind: 'recharge', title: o.name + ' Prepaid Recharge', sub: '+91 ' + fmtMob(S.rc.num) + ' · ' + S.rc.circle, face: p.p, disc: 0, logo: opLogo(S.rc.op).replace('op-logo', 'op-logo lg'),
      lines: [['Mobile Number', '+91 ' + fmtMob(S.rc.num)], ['Operator · Circle', o.name + ' · ' + S.rc.circle], ['Plan', inr(p.p) + ' · ' + p.v + (p.d ? ' · ' + p.d : '')]], meta: { mode: 'prepaid', op: S.rc.op, num: S.rc.num, circle: S.rc.circle, plan: p }, contact: S.rc.num });
  }
}
function rcCustomAmt() {
  const a = parseInt(($('#rcAmt') || {}).value || '', 10);
  if (!a || a < 10 || a > 10000) { toast('Enter an amount between ₹10 and ₹10,000', true); const i = $('#rcAmt'); if (i) i.focus(); return; }
  const dth = S.rc.mode === 'dth';
  const all = dth ? Object.values(DTH_PACKS).flat() : Object.keys(PLANS).flatMap(t => plansFor(S.rc.op, t));
  const match = all.find(p => p.p === a);
  rechargeOrder(match || (dth ? { p: a, v: 'As per pack', name: 'Custom amount', b: [] } : { p: a, v: 'As per plan', d: '', b: [] }));
}
function postFetch() {
  if (!validNum()) return;
  S.rc.postLoading = true; S.rc.post = null; renderPlans();
  if (innerWidth < 1061) $('#rcPlans').scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => {
    const h = hash(S.rc.num + S.rc.op), now = Date.now(), o = OPS[S.rc.op];
    S.rc.post = { biller: o.name + ' Postpaid', logo: opLogo(S.rc.op).replace('op-logo', 'b-logo'), name: NAMES[h % NAMES.length], idName: 'Mobile Number', idVal: '+91 ' + fmtMob(S.rc.num), billNo: o.ab.toUpperCase().replace(/[^A-Z]/g, '') + 'PB' + (h % 1e8).toString().padStart(8, '0'), billDate: now - (6 + h % 8) * DAY, due: now + (4 + h % 8) * DAY, period: IST_M.format(new Date(now - 20 * DAY)), amount: 399 + h % 1100, editable: false, cat: 'postpaid' };
    S.rc.postLoading = false; renderPlans();
  }, 1300);
}
function payPostpaid() {
  const b = S.rc.post; if (!b) return;
  openCheckout({ kind: 'bill', title: b.biller + ' Bill', sub: b.idVal + ' · ' + b.name, face: b.amount, disc: 0, logo: b.logo.replace('b-logo', 'b-logo lg'),
    lines: [['Biller', b.biller], ['Customer Name', b.name], [b.idName, b.idVal], ['Bill Number', b.billNo], ['Due Date', fmtD(b.due)]], meta: { mode: 'postpaid', op: S.rc.op, num: S.rc.num }, contact: S.rc.num });
}

/* ---------- bills ---------- */
const fetchingHTML = who => `<div class="fetching" role="status"><div class="spinner"></div><b>Fetching your bill…</b><small>Connecting to ${esc(who)} via Bharat BillPay</small><div class="skel" style="width:80%"></div><div class="skel" style="width:60%"></div><div class="skel" style="width:70%"></div></div>`;
function billCardHTML(bd, src) {
  const dueIn = Math.max(0, Math.round((bd.due - Date.now()) / DAY));
  return `<div class="billd" id="billCard">
    <div class="billd-head"><div class="bh-l">${bd.logo}<div><small>${esc(bd.biller)}</small><b>${esc(bd.name)}</b></div></div><span class="bbps-chip">${bbpsMark()}BBPS<span class="bb-long">&nbsp;Assured</span></span></div>
    <div class="billd-amt-row"><div><small>${bd.amtLabel || 'Amount Due'}</small><div class="billd-amt">${inr(bd.amount)}</div></div><span class="due-chip">Due in ${dueIn} day${dueIn === 1 ? '' : 's'}</span></div>
    <div class="rows">
      <div class="row"><span>Consumer Name</span><b>${esc(bd.name)}</b></div>
      <div class="row"><span>${esc(bd.idName)}</span><b>${esc(bd.idVal)}</b></div>
      <div class="row"><span>Bill Number</span><b>${esc(bd.billNo)}</b></div>
      <div class="row"><span>Bill Date</span><b>${fmtD(bd.billDate)}</b></div>
      <div class="row"><span>Due Date</span><b>${fmtD(bd.due)}</b></div>
      <div class="row"><span>Bill Period</span><b>${esc(bd.period)}</b></div>
    </div>
    ${bd.editable ? `<label class="field pay-amt"><span>Amount to pay</span><div class="input-group"><span class="pre">₹</span><input id="billPayAmt" inputmode="decimal" value="${bd.amount}" aria-label="Amount to pay"></div></label>` : ''}
    <div class="billd-foot"><button class="btn btn-primary btn-block btn-lg" data-act="${src === 'post' ? 'pay-post' : 'pay-bill'}" id="payBillBtn">Pay Bill · ${inr(bd.amount)}</button><p class="tiny">${ic('shield')}Zero convenience fee on UPI · Instant BBPS receipt</p></div>
  </div>`;
}
function renderBills() {
  const cat = S.bill.cat;
  $('#billPills').innerHTML = Object.keys(BILL).map(k => `<button class="pill${k === cat ? ' on' : ''}" role="tab" aria-selected="${k === cat}" data-bcat="${k}">${ic(CAT[k].icon)}${BILL[k].label}</button>`).join('');
  $('#billerHead').textContent = 'Select ' + BILL[cat].label + ' Biller';
  const q = $('#billerQ'); q.value = S.bill.q; q.placeholder = 'Search ' + BILL[cat].label.toLowerCase() + ' billers';
  renderBillerList(); renderBillMain();
  const on = $('#billPills .pill.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function renderBillerList() {
  const q = S.bill.q.trim().toLowerCase();
  const list = BILLERS[S.bill.cat].filter(b => !q || (b.name + ' ' + b.region + ' ' + b.ab).toLowerCase().includes(q));
  $('#billerList').innerHTML = list.length ? list.map(b => `<button class="biller${S.bill.biller === b.id ? ' on' : ''}" data-biller="${b.id}">${bLogo(b)}<div><b>${esc(b.name)}</b><small>${esc(b.region)}</small></div>${ic('chev')}</button>`).join('') : `<div class="empty" style="padding:20px">No billers match “${esc(S.bill.q)}”</div>`;
}
function renderBillMain() {
  const el = $('#billMain'), cat = S.bill.cat, cfg = BILL[cat];
  const b = S.bill.biller && BILLER_BY_ID[S.bill.biller];
  if (!b) {
    el.innerHTML = `<div class="card bill-form"><div class="empty" style="padding:22px 8px 8px"><div class="ei" style="background:${CAT[cat].t};color:${CAT[cat].c}">${ic(CAT[cat].icon)}</div><b>Pay your ${cfg.label.toLowerCase()} bill in seconds</b>Choose your biller to continue. Popular:</div>
      <div class="chips-line" style="justify-content:center;margin:12px 0 4px">${BILLERS[cat].slice(0, 4).map(x => `<button class="chip" data-biller="${x.id}">${esc(x.name.replace(/ \(.*\)$/, ''))}</button>`).join('')}</div>
      <div class="bill-steps"><div><b>1</b>Select your biller</div><div><b>2</b>Enter ${esc(cfg.fields[cfg.fields.length - 1].label.toLowerCase())} &amp; fetch bill</div><div><b>3</b>Pay &amp; get BBPS receipt</div></div></div>`;
    return;
  }
  el.innerHTML = `<div class="card bill-form">
    <div class="bf-head">${bLogo(b)}<div><b>${esc(b.name)}</b><small>${esc(cfg.label)} · ${esc(b.region)}</small></div><span class="bbps-chip" style="border:1px solid var(--line)">${bbpsMark()}BBPS</span></div>
    <div class="bf-fields">${cfg.fields.map(fd => `<label class="field" id="bf-${fd.k}"><span>${esc(fd.label)}</span><input class="input" data-bf="${fd.k}" ${fd.upper ? 'data-upper="1" style="text-transform:uppercase"' : ''} placeholder="${esc(fd.ph)}" value="${esc(S.bill.vals[fd.k] || '')}" autocomplete="off" ${/^\d+$/.test(fd.demo) ? 'inputmode="numeric"' : ''}><em class="err-msg">Enter a valid ${esc(fd.label.toLowerCase())}</em></label>`).join('')}</div>
    <div class="chips-line"><button class="chip" data-act="demo-bill">${ic('zap')}Try demo number</button></div>
    <button class="btn btn-primary btn-block" data-act="fetch-bill" id="fetchBillBtn">Fetch Bill</button>
    <div id="billResult">${S.bill.loading ? fetchingHTML(b.name) : S.bill.fetched ? billCardHTML(S.bill.fetched) : ''}</div>
  </div>`;
}
function selectBiller(id) {
  const b = BILLER_BY_ID[id]; if (!b) return;
  if (S.bill.cat !== b.cat) { S.bill.cat = b.cat; S.bill.q = ''; }
  if (S.bill.biller !== id) { S.bill.biller = id; S.bill.fetched = null; S.bill.vals = {}; }
  if (S.view === 'bills') { renderBills(); if (innerWidth < 1061) setTimeout(() => $('#billMain').scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); }
}
function fetchBill() {
  const b = BILLER_BY_ID[S.bill.biller], cfg = BILL[S.bill.cat]; if (!b) return;
  let ok = true;
  cfg.fields.forEach(fd => { const v = (S.bill.vals[fd.k] || '').trim(); const bad = !fd.re.test(fd.upper ? v.toUpperCase() : v); setErr('bf-' + fd.k, bad); if (bad) ok = false; });
  if (!ok) { toast('Please check the highlighted details', true); return; }
  S.bill.loading = true; S.bill.fetched = null;
  $('#billResult').innerHTML = fetchingHTML(b.name);
  const btn = $('#fetchBillBtn'); btn.disabled = true; btn.textContent = 'Fetching…';
  setTimeout(() => {
    const key = cfg.fields.map(f => S.bill.vals[f.k]).join('|').toUpperCase();
    const h = hash(b.id + key), now = Date.now();
    let amount = cfg.range[0] + h % (cfg.range[1] - cfg.range[0]);
    if (S.bill.cat === 'lpg') amount = [903, 853, 918][h % 3];
    if (S.bill.cat === 'fastag') amount = [300, 500, 750, 1000][h % 4];
    const idv = S.bill.cat === 'creditcard' ? 'XXXX XXXX XXXX ' + S.bill.vals.num : key.split('|').pop();
    S.bill.fetched = { biller: b.name, billerId: b.id, logo: bLogo(b), name: NAMES[h % NAMES.length], idName: cfg.idName, idVal: idv, billNo: b.ab.replace(/[^A-Z]/g, '') + (h % 1e9).toString().padStart(9, '0'), billDate: now - (8 + h % 10) * DAY, due: now + (3 + h % 9) * DAY, period: IST_M.format(new Date(now - 32 * DAY)) + ' – ' + IST_M.format(new Date(now - 2 * DAY)), amount, amtLabel: cfg.amtLabel, editable: !!cfg.editable, cat: S.bill.cat };
    S.bill.loading = false;
    if (S.view === 'bills' && S.bill.biller === b.id) { renderBillMain(); const c = $('#billCard'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  }, 1400);
}
function payBill() {
  const f = S.bill.fetched; if (!f) return;
  let amt = f.amount;
  if (f.editable) { amt = parseFloat(($('#billPayAmt') || {}).value); if (!(amt >= 1 && amt <= 200000)) { toast('Enter a valid amount to pay', true); return; } }
  const b = BILLER_BY_ID[f.billerId];
  openCheckout({ kind: 'bill', title: b.name.replace(/ \(.*\)$/, '') + ' · ' + BILL[f.cat].label, sub: f.idName + ' ' + f.idVal + ' · ' + f.name, face: Math.round(amt * 100) / 100, disc: 0, logo: bLogo(b, 'b-logo lg'),
    lines: [['Biller', b.name], ['Consumer Name', f.name], [f.idName, f.idVal], ['Bill Number', f.billNo], ['Due Date', fmtD(f.due)]], meta: { mode: 'bill', cat: f.cat, biller: b.id, vals: Object.assign({}, S.bill.vals) }, contact: S.bill.vals.mob || '' });
}

/* ---------- gift store ---------- */
function renderGiftStore() {
  const counts = {}; GC.forEach(b => { counts[b.cat] = (counts[b.cat] || 0) + 1; });
  $('#gcCats').innerHTML = GC_CATS.map(c => `<button class="pill${S.gift.cat === c ? ' on' : ''}" role="tab" aria-selected="${S.gift.cat === c}" data-gcat="${c}">${c}<span class="cnt">${c === 'All' ? GC.length : counts[c] || 0}</span></button>`).join('');
  renderGcGrid();
}
function renderGcGrid() {
  const q = S.gift.q.trim().toLowerCase();
  const list = GC.filter(b => (S.gift.cat === 'All' || b.cat === S.gift.cat) && (!q || (b.name + ' ' + b.cat).toLowerCase().includes(q)));
  $('#gcGrid').innerHTML = list.length ? list.map(gcItem).join('') : `<div class="empty card" style="grid-column:1/-1"><div class="ei">${ic('gift')}</div><b>No brands found</b>Try “Amazon”, “Swiggy” or “Myntra”</div>`;
}
const DENOMS = [250, 500, 1000, 2000, 5000];
function openGift(id, preset) {
  const b = GC_BY_ID[id]; if (!b) return;
  S.gc = { b, amt: (preset && preset.amt) || 1000, qty: (preset && preset.qty) || 1, mode: 'self', to: { name: '', contact: '', note: '' } };
  $('#giftTitle').innerHTML = esc(b.name) + ' Gift Card<small>' + discLabel(b) + ' · Instant delivery</small>';
  renderGiftSheet(); openSheet('giftSheet');
}
function renderGiftSheet() {
  const g = S.gc, b = g.b, custom = !DENOMS.includes(g.amt);
  $('#giftBody').innerHTML = `<div class="gs-grid"><div class="gs-left">${vcard(b, true)}<div class="gs-info"><h4>${esc(b.name)}</h4><p>${esc(b.about)}</p><div class="gs-badges"><span class="r">${discLabel(b)}</span><span>Valid ${b.valid}</span><span>Instant e-voucher</span><span>₹100 – ₹10,000</span></div></div><div class="calc-wrap"><span class="flabel">Price breakdown</span><div class="calc" id="gcCalc"></div></div></div>
    <div class="gs-right"><div class="field"><span class="flabel">Select amount</span><div class="denoms">${DENOMS.map(d => `<button class="denom${g.amt === d ? ' on' : ''}" data-denom="${d}" aria-pressed="${g.amt === d}">₹${d.toLocaleString('en-IN')}</button>`).join('')}
      <label class="custom-amt${custom ? ' on' : ''}"><span class="sr">Custom amount</span><div class="input-group"><span class="pre">₹</span><input id="gcCustom" inputmode="numeric" maxlength="5" placeholder="Custom amount" value="${custom ? g.amt : ''}"></div></label></div>
      <em class="err-msg" id="gcAmtErr" style="display:none">Enter an amount between ₹100 and ₹10,000</em></div>
    <div class="gs-row"><div><span class="flabel" style="margin:0">Quantity</span><small class="muted">Max 10 vouchers per order</small></div><div class="qty"><button data-qty="-1" aria-label="Decrease quantity" ${g.qty <= 1 ? 'disabled' : ''}>${ic('minus')}</button><output id="gcQty" aria-live="polite">${g.qty}</output><button data-qty="1" aria-label="Increase quantity" ${g.qty >= 10 ? 'disabled' : ''}>${ic('plus')}</button></div></div>
    <div class="toggle2" role="group" aria-label="Who is it for"><button data-gmode="self" class="${g.mode === 'self' ? 'on' : ''}" aria-pressed="${g.mode === 'self'}">${ic('self')}For Myself</button><button data-gmode="gift" class="${g.mode === 'gift' ? 'on' : ''}" aria-pressed="${g.mode === 'gift'}">${ic('send')}Send as a Gift</button></div>
    ${g.mode === 'gift' ? `<div class="gift-fields"><label class="field" id="gfName"><span>Recipient name</span><input class="input" id="gName" placeholder="e.g. Anjali Das" value="${esc(g.to.name)}" autocomplete="off"><em class="err-msg">Enter recipient's name</em></label>
      <label class="field" id="gfTo"><span>Recipient email or mobile</span><input class="input" id="gTo" placeholder="name@email.com or 10-digit mobile" value="${esc(g.to.contact)}" autocomplete="off"><em class="err-msg">Enter a valid email or 10-digit mobile</em></label>
      <label class="field full"><span>Personal note <span class="counter" id="gNoteCnt">${g.to.note.length}/150</span></span><textarea class="input" id="gNote" maxlength="150" placeholder="Happy Birthday! Treat yourself 🎉">${esc(g.to.note)}</textarea></label></div>` : `<div class="self-note">${ic('zap')}<span>Code &amp; PIN appear instantly on screen and are sent to your mobile/email.</span></div>`}
    </div></div>`;
  updateGiftCalc();
}
function giftNums() { const g = S.gc, face = g.amt * g.qty, disc = Math.round(face * g.b.disc) / 100; return { face, disc: Math.round(disc * 100) / 100, pay: Math.round((face - disc) * 100) / 100 }; }
function updateGiftCalc() {
  const g = S.gc, n = giftNums(), valid = g.amt >= 100 && g.amt <= 10000;
  $('#gcCalc').innerHTML = `<div class="row"><span>Face Value</span><b>${inr(g.amt)} × ${g.qty} = ${inr(n.face)}</b></div><div class="row"><span>Instant Discount (${g.b.disc}%)</span><b class="neg">−${inr(n.disc)}</b></div><div class="row total"><span>You Pay</span><b>${inr(n.pay)}</b></div>` + (valid && n.disc > 0 ? `<div class="save-banner" style="margin-bottom:10px">${ic('tag')}You save ${inr(n.disc)} instantly on this order</div>` : '');
  $('#giftFoot').innerHTML = `<div class="foot-total"><small>You pay</small><b>${inr(n.pay)}</b><s>${inr(n.face)}</s></div><button class="btn btn-primary btn-lg" data-act="gift-proceed" ${valid ? '' : 'disabled'}>Proceed to Pay ${ic('chev')}</button>`;
  const e = $('#gcAmtErr'); if (e) e.style.display = valid ? 'none' : 'block';
}
function giftProceed() {
  const g = S.gc, n = giftNums();
  if (!(g.amt >= 100 && g.amt <= 10000)) { toast('Enter an amount between ₹100 and ₹10,000', true); return; }
  if (g.mode === 'gift') {
    const nOk = g.to.name.trim().length >= 2, c = g.to.contact.trim(), cOk = reMob.test(c) || reEmail.test(c);
    setErr('gfName', !nOk); setErr('gfTo', !cOk);
    if (!nOk || !cOk) { toast("Add recipient's name and email/mobile", true); return; }
  }
  const b = g.b, gift = g.mode === 'gift';
  closeSheet('giftSheet');
  openCheckout({ kind: 'gift', title: b.name + ' Gift Card', sub: inr(g.amt) + ' × ' + g.qty + (gift ? ' · Gift for ' + g.to.name.trim() : ' · For myself'), face: n.face, disc: n.disc, logo: gcLogo(b),
    lines: [['Brand', b.name], ['Denomination', inr(g.amt) + ' × ' + g.qty], ['Delivery', gift ? 'Gift to ' + g.to.name.trim() + ' (' + g.to.contact.trim() + ')' : 'To you (SMS & email)']].concat(gift && g.to.note.trim() ? [['Note', '“' + g.to.note.trim() + '”']] : []),
    meta: { mode: 'gift', brand: b.id, amt: g.amt, qty: g.qty, gift, to: Object.assign({}, g.to) }, contact: '' });
}

/* ---------- checkout ---------- */
const UPI_APPS = [{ id: 'gpay', n: 'GPay', bg: '#1A73E8', t: 'G' }, { id: 'phonepe', n: 'PhonePe', bg: '#5F259F', t: 'Pe' }, { id: 'paytm', n: 'Paytm', bg: '#00BAF2', fg: '#002E6E', t: 'P' }, { id: 'bhim', n: 'BHIM', bg: '#0B7A5E', t: 'B' }, { id: 'qr', n: 'Scan QR', bg: '#0B1030', t: 'QR' }];
const BANKS = [['SBI', 'State Bank of India', '#1A4CA1'], ['HDFC', 'HDFC Bank', '#004C8F'], ['ICICI', 'ICICI Bank', '#AE282E'], ['AXIS', 'Axis Bank', '#97144D'], ['KOTAK', 'Kotak Bank', '#ED1C24'], ['BOB', 'Bank of Baroda', '#F15A22']];
function totals() { const o = S.order, base = Math.round((o.face - (o.disc || 0)) * 100) / 100, promo = S.promo ? Math.min(25, Math.max(0, base - 1)) : 0; return { base, promo, total: Math.round((base - promo) * 100) / 100 }; }
function openCheckout(order) {
  S.order = order; S.promo = null; S.promoErr = ''; S.processing = false;
  $('#coProc').classList.remove('show');
  renderCheckout(); openSheet('coSheet');
}
function qrSVG(seed) {
  const n = 25; let h = hash(seed), cells = '';
  const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (finder(x, y)) continue; h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0; if (h % 100 < 47) cells += 'M' + x + ' ' + y + 'h1v1h-1z'; }
  const f = (x, y) => `<path d="M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`;
  return `<svg viewBox="0 0 25 25" shape-rendering="crispEdges" fill="#0B1030" aria-label="UPI QR code">${f(0, 0)}${f(18, 0)}${f(0, 18)}<path d="${cells}"/></svg>`;
}
function renderCheckout() {
  const o = S.order, contact = (S.user && S.user.mobile) || o.contact || S.lastContact || '';
  const labelTo = o.kind === 'gift' ? 'Send voucher & receipt to' : 'Send receipt to';
  $('#coBody').innerHTML = `<div class="co-grid">
    <div>
      <div class="co-sec"><h4>Order summary</h4>
        <div class="co-item">${o.logo}<div><b>${esc(o.title)}</b><small>${esc(o.sub)}</small></div></div>
        <div class="co-rows" id="coRows"></div></div>
      <div class="co-sec"><h4>Promo code</h4><div id="promoWrap"></div></div>
      <div class="co-sec"><h4>${labelTo}</h4>
        <label class="field" id="fContact"><span class="sr">Mobile number or email</span><input class="input" id="coContact" placeholder="10-digit mobile or email address" value="${esc(contact)}" autocomplete="email"><em class="err-msg">Enter a valid 10-digit mobile number or email</em></label>
        <div class="guest-note">${ic('lock')}${S.user ? 'Signed in as +91 ' + fmtMob(S.user.mobile) : 'Guest checkout — no sign-in needed'}</div></div>
    </div>
    <div><div class="co-sec"><h4>Payment method</h4><div id="pmList"></div></div></div>
  </div>`;
  renderPromo(); renderPM(); updateTotals();
}
function updateTotals() {
  const o = S.order, t = totals();
  const rows = [['Amount', inr(o.face)]];
  if (o.disc) rows.push(['Instant discount', '−' + inr(o.disc), 'neg']);
  if (t.promo) rows.push(['Promo (' + S.promo + ')', '−' + inr(t.promo), 'neg']);
  rows.push(['Convenience fee', '<span class="neg">FREE</span> <s class="muted" style="font-weight:500">₹' + (o.kind === 'bill' ? 10 : 5) + '</s>']);
  $('#coRows').innerHTML = rows.map(r => `<div class="row"><span>${r[0]}</span><b class="${r[2] || ''}">${r[1]}</b></div>`).join('') + `<div class="row total"><span>Total payable</span><b>${inr(t.total)}</b></div>`;
  const saved = (o.disc || 0) + t.promo;
  $('#coFoot').innerHTML = `<div class="foot-total"><small>${saved ? 'You save ' + inr(saved) : 'Total payable'}</small><b>${inr(t.total)}</b></div><button class="btn btn-primary btn-lg" id="payBtn" data-act="pay">${ic('lock')}Pay ${inr(t.total)}</button>`;
  if (S.pay.m === 'wallet') renderPM();
}
function renderPromo() {
  const w = $('#promoWrap');
  if (S.promo) { w.innerHTML = `<div class="applied">${ic('check')}<span><b>${S.promo}</b> applied · You save ${inr(totals().promo)}</span><button data-act="promo-remove">Remove</button></div>`; return; }
  w.innerHTML = `<div class="promo-box"><input class="input" id="promoIn" placeholder="Enter promo code" aria-label="Promo code" autocomplete="off"><button class="btn btn-ghost" data-act="promo-apply">Apply</button></div><div class="promo-err" id="promoErr">${esc(S.promoErr)}</div>
    <button class="offer-chip" data-act="promo-quick">${ic('tag')}<span>Use <b>PAYPRIME</b> — extra ₹25 off on orders above ₹100</span></button>`;
}
function applyPromo(code) {
  code = (code || '').trim().toUpperCase();
  if (!code) { S.promoErr = 'Enter a promo code'; }
  else if (code !== 'PAYPRIME') { S.promoErr = '“' + code + '” is invalid or expired. Try PAYPRIME'; }
  else if (totals().base < 100) { S.promoErr = 'PAYPRIME needs a minimum order of ₹100'; }
  else { S.promo = 'PAYPRIME'; S.promoErr = ''; toast('PAYPRIME applied · ₹25 off'); }
  renderPromo(); updateTotals();
}
function renderPM() {
  const p = S.pay, t = totals();
  const pm = (id, icon, label, sub, body) => `<div class="pm${p.m === id ? ' on' : ''}"><button class="pm-head" data-pm="${id}" aria-expanded="${p.m === id}"><span class="radio"></span><span class="pm-ico">${icon}</span><div><b>${label}</b><small>${sub}</small></div></button><div class="pm-body">${body}</div></div>`;
  const upiBody = `<div class="upi-apps">${UPI_APPS.map(a => `<button class="upi-app${p.app === a.id ? ' on' : ''}" data-upi="${a.id}" aria-pressed="${p.app === a.id}"><span class="app-logo" style="background:${a.bg};color:${a.fg || '#fff'}">${a.id === 'qr' ? ic('qr') : a.t}</span>${a.n}</button>`).join('')}</div>
    ${p.app === 'qr' ? `<div class="qr-box">${qrSVG(S.order.title + t.total)}<p><b>Scan &amp; pay ${inr(t.total)}</b>Open any UPI app and scan this code. Tap Pay below once done.</p></div>` : ''}
    <label class="field" id="fUpi" style="margin:0"><span>Or pay using UPI ID</span><input class="input" id="upiId" placeholder="yourname@okaxis" value="${esc(p.upiId || '')}" autocomplete="off"><em class="err-msg">Enter a valid UPI ID (e.g. name@okhdfc)</em></label>`;
  const cardBody = `<label class="field" id="fCard"><span>Card number</span><input class="input" id="cardNum" inputmode="numeric" maxlength="19" placeholder="1234 5678 9012 3456" value="${esc(p.card || '')}" autocomplete="cc-number"><em class="err-msg">Enter a valid card number</em></label>
    <div class="form-2"><label class="field" id="fExp"><span>Expiry (MM/YY)</span><input class="input" id="cardExp" inputmode="numeric" maxlength="5" placeholder="MM/YY" value="${esc(p.exp || '')}" autocomplete="cc-exp"><em class="err-msg">Invalid expiry</em></label><label class="field" id="fCvv"><span>CVV</span><input class="input" id="cardCvv" inputmode="numeric" maxlength="4" type="password" placeholder="•••" autocomplete="cc-csc"><em class="err-msg">Invalid CVV</em></label></div>
    <label class="field" id="fCname" style="margin:0"><span>Name on card</span><input class="input" id="cardName" placeholder="As printed on card" value="${esc(p.cname || '')}" autocomplete="cc-name"><em class="err-msg">Enter name on card</em></label>`;
  const nbBody = `<div class="nb-grid">${BANKS.map(b => `<button class="bank${p.bank === b[0] ? ' on' : ''}" data-bank="${b[0]}"><span class="b-logo" style="background:${b[2]}">${b[0].slice(0, 4)}</span>${b[1].replace(' Bank', '').replace('State Bank of India', 'SBI')}</button>`).join('')}</div>
    <select class="input" id="nbOther" aria-label="Other banks"><option value="">Other banks</option>${['Punjab National Bank', 'Canara Bank', 'Union Bank of India', 'Bank of India', 'IndusInd Bank', 'Yes Bank', 'IDFC FIRST Bank', 'Federal Bank', 'Indian Bank', 'UCO Bank'].map(n => `<option${p.bank === n ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  const short = t.total > WALLET_BAL;
  const wBody = `<div class="wallet-bal"><span>Available balance</span><b>${inr(WALLET_BAL)}</b></div>${short ? `<div class="warn">Insufficient balance for ${inr(t.total)}. Choose UPI or card.</div>` : `<div class="tiny" style="justify-content:flex-start">${ic('check')}Balance after payment: ${inr(WALLET_BAL - t.total)}</div>`}`;
  $('#pmList').innerHTML = pm('upi', '<b style="font-size:12px">UPI</b>', 'UPI', 'GPay, PhonePe, Paytm, BHIM or scan QR', upiBody) + pm('card', ic('card'), 'Debit / Credit Card', 'Visa, Mastercard, RuPay, Amex', cardBody) + pm('nb', ic('bank'), 'NetBanking', '50+ Indian banks', nbBody) + pm('wallet', ic('wallet'), 'PayPrime Wallet', 'Balance ' + inr(WALLET_BAL), wBody) +
    `<div class="secure-row"><span>${ic('lock')}256-bit SSL</span><span>${ic('shield')}PCI-DSS compliant</span><span>${ic('check')}RBI-compliant</span></div>`;
}
function luhn(n) { let s = 0, alt = false; for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; }
function pay() {
  if (S.processing) return;
  const c = ($('#coContact').value || '').trim(), t = totals(), p = S.pay;
  const cOk = reMob.test(c) || reEmail.test(c); setErr('fContact', !cOk);
  if (!cOk) { toast('Enter mobile or email for your receipt', true); $('#coContact').focus(); return; }
  if (p.m === 'upi' && p.app === 'upiid') { const ok = /^[\w.\-]{2,}@[a-z]{2,}$/i.test(p.upiId || ''); setErr('fUpi', !ok); if (!ok) { toast('Enter a valid UPI ID', true); return; } }
  if (p.m === 'card') {
    const num = (p.card || '').replace(/\s/g, ''), exp = p.exp || '', cvv = ($('#cardCvv') || {}).value || '';
    const mm = +exp.slice(0, 2), yy = +exp.slice(3, 5);
    const a = /^\d{15,16}$/.test(num) && luhn(num), b = /^\d{2}\/\d{2}$/.test(exp) && mm >= 1 && mm <= 12 && (yy > 26 || (yy === 26 && mm >= 12)), cv = /^\d{3,4}$/.test(cvv), nm = (p.cname || '').trim().length >= 2;
    setErr('fCard', !a); setErr('fExp', !b); setErr('fCvv', !cv); setErr('fCname', !nm);
    if (!(a && b && cv && nm)) { toast('Please check your card details', true); return; }
  }
  if (p.m === 'nb' && !p.bank) { toast('Select your bank', true); return; }
  if (p.m === 'wallet' && t.total > WALLET_BAL) { toast('Insufficient wallet balance', true); return; }
  S.lastContact = c; store.set('pp_contact', c);
  S.processing = true;
  const proc = $('#coProc'), txt = $('#procTxt');
  txt.textContent = 'Processing payment securely…'; proc.classList.add('show');
  setTimeout(() => { txt.textContent = S.order.kind === 'bill' ? 'Confirming with Bharat BillPay…' : S.order.kind === 'gift' ? 'Generating your voucher…' : 'Confirming with operator…'; }, 900);
  setTimeout(() => { S.processing = false; proc.classList.remove('show'); completeOrder(c); }, 1900);
}
function methodLabel() {
  const p = S.pay;
  if (p.m === 'upi') return 'UPI · ' + (p.app === 'upiid' ? (p.upiId || 'UPI ID') : (UPI_APPS.find(a => a.id === p.app) || {}).n);
  if (p.m === 'card') return 'Card •••• ' + (p.card || '').replace(/\s/g, '').slice(-4);
  if (p.m === 'nb') return 'NetBanking · ' + p.bank;
  return 'PayPrime Wallet';
}
function voucherCode() { return [rnd(4, AL), rnd(4, AL), rnd(4, AL), rnd(4, AL)].join('-'); }
function completeOrder(contact) {
  const o = S.order, t = totals(), now = Date.now(), d = new Date(now);
  const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const rec = { id: 'PP' + ymd + rnd(8), kind: o.kind, title: o.title, sub: o.sub, face: o.face, disc: o.disc || 0, promo: t.promo, amount: t.total, method: methodLabel(), contact, ts: now, logo: o.logo, lines: o.lines, meta: o.meta, isNew: true };
  if (o.kind === 'bill') rec.bbpsRef = 'CC01' + rnd(4, UP) + rnd(12);
  if (o.kind === 'recharge') rec.opRef = rnd(2, UP) + rnd(10);
  if (o.kind === 'gift') rec.vouchers = Array.from({ length: o.meta.qty }, () => ({ code: voucherCode(), pin: rnd(6), amt: o.meta.amt }));
  rec.cb = Math.max(1, Math.round(t.total * (o.kind === 'recharge' ? 0.01 : 0.015)));
  S.cashback += rec.cb; store.set('pp_cb', S.cashback); updateCashback(true);
  S.orders.unshift(rec); saveOrders();
  closeSheet('coSheet');
  renderRepeat(); if (S.view === 'orders') renderOrders();
  setTimeout(() => openReceipt(rec, true), 120);
}
function updateCashback(bump) { $('#cbAmt').textContent = S.cashback.toLocaleString('en-IN'); if (bump) { const p = $('#cashbackPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } }

/* ---------- receipt ---------- */
const idRow = (label, val) => `<div class="row"><span>${label}</span><span class="id-row"><code>${esc(val)}</code><button class="icon-copy" data-copy="${esc(val)}" aria-label="Copy ${esc(label)}">${ic('copy')}</button></span></div>`;
function openReceipt(r, fresh) {
  $('#rcTitle').textContent = r.kind === 'gift' ? 'Your Gift Voucher' : 'Payment Receipt';
  const vouchers = (r.vouchers || []).map((v, i) => `<div class="voucher"><div class="vh"><span>Voucher ${r.vouchers.length > 1 ? i + 1 + ' of ' + r.vouchers.length : ''} · ${inr(v.amt)}</span><span>Valid till ${fmtD(r.ts + 365 * DAY)}</span></div>
    <div class="code-row"><div><small>Voucher Code</small><span class="code">${v.code}</span></div><button class="copy-btn" data-copy="${v.code}" aria-label="Copy voucher code">${ic('copy')}Copy</button></div>
    <div class="code-row"><div><small>PIN</small><span class="code">${v.pin}</span></div><button class="copy-btn" data-copy="${v.pin}" aria-label="Copy PIN">${ic('copy')}Copy</button></div></div>`).join('');
  $('#rcBody').innerHTML = `<div class="rc-top"><div class="check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h3>${r.kind === 'gift' ? 'Voucher Delivered!' : r.kind === 'bill' ? 'Bill Paid Successfully' : 'Recharge Successful'}</h3><div class="rc-amt">${inr(r.amount)}</div><small>${fmtDT(r.ts)}</small>
      ${fresh && r.cb ? `<div><span class="cb-earned">${ic('gift')}₹${r.cb} cashback earned</span></div>` : ''}</div>
    <div class="rc-body">
      <div class="rc-item">${r.logo}<div><b>${esc(r.title)}</b><small>${esc(r.sub)}</small></div>${r.kind === 'bill' ? `<span class="bbps-chip" style="border:1px solid var(--line)">${bbpsMark()}BBPS</span>` : ''}</div>
      ${vouchers}
      <div class="rows" style="padding:6px 0 0">
        ${idRow('Transaction ID', r.id)}
        ${r.bbpsRef ? idRow('BBPS Ref ID', r.bbpsRef) : ''}${r.opRef ? idRow('Operator Ref', r.opRef) : ''}
        ${(r.lines || []).map(l => `<div class="row"><span>${esc(l[0])}</span><b>${esc(l[1])}</b></div>`).join('')}
        <div class="row"><span>Amount</span><b>${inr(r.face)}</b></div>
        ${r.disc ? `<div class="row"><span>Instant discount</span><b class="neg">−${inr(r.disc)}</b></div>` : ''}${r.promo ? `<div class="row"><span>Promo PAYPRIME</span><b class="neg">−${inr(r.promo)}</b></div>` : ''}
        <div class="row"><span>Paid via</span><b>${esc(r.method)}</b></div>
        <div class="row"><span>Date &amp; Time</span><b>${fmtDT(r.ts)}</b></div>
        <div class="row"><span>${r.kind === 'gift' ? 'Voucher sent to' : 'Receipt sent to'}</span><b>${esc(maskTo(r.contact || ''))}</b></div>
        <div class="row"><span>Status</span><b><span class="status">${ic('check').replace('<svg', '<svg style="width:12px;height:12px;display:inline;vertical-align:-1px"')} SUCCESS</span></b></div>
      </div>
    </div>
    <div class="rc-actions"><button class="btn btn-line" data-act="rc-download" data-id="${r.id}">${ic('download')}Download</button>${S.view === 'orders' && !fresh ? `<button class="btn btn-primary" data-repeat="${r.id}">${ic('repeat')}Repeat</button>` : `<button class="btn btn-primary" data-act="rc-orders">View Orders</button>`}</div>`;
  openSheet('rcSheet');
}
function downloadReceipt(id) {
  const r = S.orders.find(o => o.id === id); if (!r) return;
  const lines = ['PayPrime — ' + (r.kind === 'gift' ? 'Gift Voucher' : 'Payment Receipt'), '', r.title, r.sub, '', 'Transaction ID: ' + r.id];
  if (r.bbpsRef) lines.push('BBPS Ref ID: ' + r.bbpsRef); if (r.opRef) lines.push('Operator Ref: ' + r.opRef);
  (r.lines || []).forEach(l => lines.push(l[0] + ': ' + l[1]));
  (r.vouchers || []).forEach((v, i) => lines.push('Voucher ' + (i + 1) + ': ' + v.code + '  PIN: ' + v.pin));
  lines.push('Amount Paid: ' + inr(r.amount), 'Paid via: ' + r.method, 'Date & Time: ' + fmtDT(r.ts), 'Status: SUCCESS');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' })); a.download = 'PayPrime-' + r.id + '.txt'; document.body.appendChild(a); a.click(); a.remove();
  toast('Receipt downloaded');
}
async function copyText(t, btn) {
  let ok = false;
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(t); ok = true; } } catch (e) {}
  if (!ok) { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  const prev = btn.innerHTML; btn.classList.add('ok');
  btn.innerHTML = btn.classList.contains('icon-copy') ? ic('check') : ic('check') + 'Copied';
  setTimeout(() => { btn.classList.remove('ok'); btn.innerHTML = prev; }, 1600);
  toast('Copied: ' + t);
}

/* ---------- orders ---------- */
function seedOrders() {
  const n = Date.now(), H = 36e5;
  const tp = BILLERS.electricity[0], hd = BILLERS.fastag[0], ind = BILLERS.lpg[0];
  const amz = GC_BY_ID.amazon, swg = GC_BY_ID.swiggy;
  return [
    { id: 'PP261210' + '48217735', kind: 'recharge', title: 'Jio Prepaid Recharge', sub: '+91 70081 23456 · Odisha', face: 349, disc: 0, promo: 0, amount: 349, method: 'UPI · PhonePe', contact: '7008123456', ts: n - 2 * DAY - 3 * H, logo: opLogo('jio').replace('op-logo', 'op-logo lg'), opRef: 'JR4810273645', lines: [['Mobile Number', '+91 70081 23456'], ['Operator · Circle', 'Jio · Odisha'], ['Plan', '₹349 · 28 days · 2 GB/day']], meta: { mode: 'prepaid', op: 'jio', num: '7008123456', circle: 'Odisha', plan: PLANS['Popular'][1] } },
    { id: 'PP261207' + '90315528', kind: 'bill', title: 'TP Central Odisha Distribution Ltd · Electricity', sub: 'Consumer No. 511204389021 · Sanjay Patnaik', face: 1842, disc: 0, promo: 0, amount: 1842, method: 'UPI · GPay', contact: '9437012345', ts: n - 5 * DAY - 6 * H, logo: bLogo(tp, 'b-logo lg'), bbpsRef: 'CC01KXRP503918274466', lines: [['Biller', tp.name], ['Consumer Name', 'Sanjay Patnaik'], ['Consumer No.', '511204389021'], ['Bill Number', 'TPC004812937'], ['Due Date', fmtD(n + 2 * DAY)]], meta: { mode: 'bill', cat: 'electricity', biller: tp.id, vals: { num: '511204389021' } } },
    { id: 'PP261205' + '17462093', kind: 'gift', title: 'Amazon Pay Gift Card', sub: '₹1,000 × 1 · For myself', face: 1000, disc: 30, promo: 0, amount: 970, method: 'Card •••• 4821', contact: 'rahul.m@gmail.com', ts: n - 7 * DAY - 2 * H, logo: gcLogo(amz), vouchers: [{ code: 'AMZP-7K4Q-X92M-HT3D', pin: '482915', amt: 1000 }], lines: [['Brand', 'Amazon Pay'], ['Denomination', '₹1,000 × 1'], ['Delivery', 'To you (SMS & email)']], meta: { mode: 'gift', brand: 'amazon', amt: 1000, qty: 1 } },
    { id: 'PP261203' + '66120458', kind: 'bill', title: 'HDFC Bank FASTag · FASTag', sub: 'Vehicle No. OD02AK4521 · Rahul Mohanty', face: 500, disc: 0, promo: 0, amount: 500, method: 'UPI · Paytm', contact: '7008123456', ts: n - 9 * DAY - 8 * H, logo: bLogo(hd, 'b-logo lg'), bbpsRef: 'CC01FTGQ771204938815', lines: [['Biller', hd.name], ['Consumer Name', 'Rahul Mohanty'], ['Vehicle No.', 'OD02AK4521']], meta: { mode: 'bill', cat: 'fastag', biller: hd.id, vals: { num: 'OD02AK4521' } } },
    { id: 'PP261201' + '30985127', kind: 'recharge', title: 'Tata Play DTH Recharge', sub: 'Family Mega Pack · 1 month', face: 399, disc: 0, promo: 0, amount: 399, method: 'NetBanking · SBI', contact: '7008123456', ts: n - 11 * DAY - 4 * H, logo: opLogo('tataplay', true).replace('op-logo', 'op-logo lg'), opRef: 'TP7730291184', lines: [['Subscriber ID', '1023456789'], ['Operator', 'Tata Play'], ['Pack', 'Family Mega Pack · 1 month']], meta: { mode: 'dth', op: 'tataplay', sub: '1023456789', plan: DTH_PACKS['Popular'][1] } },
    { id: 'PP261128' + '81543306', kind: 'gift', title: 'Swiggy Gift Card', sub: '₹500 × 1 · Gift for Anjali', face: 500, disc: 40, promo: 0, amount: 460, method: 'UPI · GPay', contact: '9437012345', ts: n - 14 * DAY - 5 * H, logo: gcLogo(swg), vouchers: [{ code: 'SWGY-M3T8-P2QW-9XKC', pin: '730264', amt: 500 }], lines: [['Brand', 'Swiggy'], ['Denomination', '₹500 × 1'], ['Delivery', 'Gift to Anjali (anjali.d@gmail.com)'], ['Note', '“Happy Birthday Anjali! 🎂”']], meta: { mode: 'gift', brand: 'swiggy', amt: 500, qty: 1 } },
    { id: 'PP261124' + '20458871', kind: 'bill', title: 'Indane Gas (Indian Oil) · LPG Gas', sub: 'LPG ID / Mobile 9437012345 · Ananya Das', face: 903, disc: 0, promo: 0, amount: 903, method: 'PayPrime Wallet', contact: '9437012345', ts: n - 18 * DAY - 7 * H, logo: bLogo(ind, 'b-logo lg'), bbpsRef: 'CC01LPGD408812736590', lines: [['Biller', ind.name], ['Consumer Name', 'Ananya Das'], ['LPG ID / Mobile', '9437012345']], meta: { mode: 'bill', cat: 'lpg', biller: ind.id, vals: { num: '9437012345' } } }
  ];
}
function saveOrders() { store.set('pp_orders', S.orders.filter(o => !o.seed).slice(0, 30).map(o => Object.assign({}, o, { isNew: false }))); }
function loadOrders() { const mine = store.get('pp_orders', []); S.orders = mine.concat(seedOrders().map(o => Object.assign(o, { seed: true }))); }
const KIND = { All: null, Recharges: 'recharge', Bills: 'bill', 'Gift Cards': 'gift' };
function renderOrders() {
  const c = { All: S.orders.length }; S.orders.forEach(o => { const k = Object.keys(KIND).find(k => KIND[k] === o.kind); c[k] = (c[k] || 0) + 1; });
  $('#ordFilters').innerHTML = Object.keys(KIND).map(k => `<button class="pill${S.ofilter === k ? ' on' : ''}" data-ofilter="${k}">${k}<span class="cnt">${c[k] || 0}</span></button>`).join('');
  $('#syncNudge').innerHTML = S.user ? '' : `<div class="sync-nudge"><span class="si">${ic('sync')}</span><div><b>Sign in to sync your orders</b>Optional — guest orders on this device are always saved here.</div><button class="btn btn-primary" style="height:40px" data-act="login">Sign In</button></div>`;
  const list = S.orders.filter(o => !KIND[S.ofilter] || o.kind === KIND[S.ofilter]);
  $('#ordList').innerHTML = list.length ? list.map(r => `<div class="ord${r.isNew ? ' new' : ''}" data-rec="${r.id}" role="button" tabindex="0" aria-label="View receipt for ${esc(r.title)}">${r.logo}<div class="ord-mid"><b>${esc(r.title)}</b><small>${esc(r.sub)}</small><small class="muted">${fmtDT(r.ts)} · ${r.id}</small></div>
      <div class="ord-right"><div class="ord-amt"><b>${inr(r.amount)}</b><span class="status">SUCCESS</span></div><div class="ord-actions"><button class="mini-btn" data-view-rec="${r.id}">${r.kind === 'gift' ? ic('gift') + 'Voucher' : ic('orders') + 'Receipt'}</button><button class="mini-btn pri" data-repeat="${r.id}">${ic('repeat')}Repeat</button></div></div></div>`).join('')
    : `<div class="empty"><div class="ei">${ic('orders')}</div><b>No orders yet</b>Your recharges, bills and vouchers will appear here.</div>`;
  S.orders.forEach(o => { o.isNew = false; });
}
function repeatOrder(id) {
  const r = S.orders.find(o => o.id === id); if (!r) return;
  const m = r.meta || {};
  $$('.overlay.open').forEach(o => closeSheet(o.id));
  if (m.mode === 'prepaid' || m.mode === 'dth') {
    S.rc.mode = m.mode;
    if (m.mode === 'prepaid') { S.rc.num = m.num; S.rc.op = m.op; S.rc.circle = m.circle; S.rc.manualOp = true; } else { S.rc.dop = m.op; S.rc.sub = m.sub; }
    go('#/recharge/' + m.mode);
    setTimeout(() => rechargeOrder(m.plan), 250);
  } else if (m.mode === 'postpaid') {
    S.rc.mode = 'postpaid'; S.rc.num = m.num; S.rc.op = m.op; S.rc.post = null; go('#/recharge/postpaid'); setTimeout(postFetch, 200);
  } else if (m.mode === 'bill') {
    S.bill.cat = m.cat; S.bill.biller = m.biller; S.bill.vals = Object.assign({}, m.vals); S.bill.fetched = null; S.bill.q = '';
    go('#/bills/' + m.cat); setTimeout(fetchBill, 250); toast('Fetching latest bill…');
  } else if (m.mode === 'gift') { openGift(m.brand, { amt: m.amt, qty: m.qty }); }
}

/* ---------- login ---------- */
let otpTimer;
function openLogin() { renderLogin(1); openSheet('loginSheet'); }
function renderLogin(step) {
  const b = $('#loginBody');
  clearInterval(otpTimer);
  if (step === 1) {
    b.innerHTML = `<div class="login-ill"><img src="assets/payprime-icon.png" alt=""><div><b>Faster checkout &amp; synced orders</b><small>Sign-in is optional — you can always pay as a guest.</small></div></div>
      <label class="field" id="fLogin"><span>Mobile Number</span><div class="input-group"><span class="pre">+91</span><input id="loginMob" inputmode="numeric" maxlength="10" placeholder="Enter 10-digit mobile number" autocomplete="tel-national"></div><em class="err-msg">Enter a valid 10-digit mobile number</em></label>
      <button class="btn btn-primary btn-block btn-lg" data-act="otp-send">Get OTP</button>
      <p class="tiny">${ic('lock')}By continuing you agree to PayPrime's Terms &amp; Privacy Policy</p>`;
    return;
  }
  b.innerHTML = `<p style="margin:0 0 14px;color:var(--ink-2)">Enter the 6-digit OTP sent to <b>+91 ${fmtMob(S.loginMob)}</b> <button class="link-btn" data-act="otp-edit" style="padding:0 4px">Edit</button></p>
    <div class="otp" id="otpBoxes">${[0, 1, 2, 3, 4, 5].map(i => `<input inputmode="numeric" maxlength="1" aria-label="OTP digit ${i + 1}" autocomplete="${i === 0 ? 'one-time-code' : 'off'}">`).join('')}</div>
    <div class="otp-meta"><span id="otpErr"></span><button data-act="otp-resend" id="otpResend" disabled>Resend in 30s</button></div>
    <button class="btn btn-primary btn-block btn-lg" data-act="otp-verify">Verify &amp; Sign In</button>
    <p class="demo-hint">Demo mode: enter any 6 digits (e.g. 123456)</p>`;
  let s = 30; const btn = $('#otpResend');
  otpTimer = setInterval(() => { s--; if (s <= 0) { clearInterval(otpTimer); btn.disabled = false; btn.textContent = 'Resend OTP'; } else btn.textContent = 'Resend in ' + s + 's'; }, 1000);
  setTimeout(() => { const f = $('#otpBoxes input'); if (f) f.focus(); }, 80);
}
function sendOtp() {
  const v = ($('#loginMob').value || '').trim(), ok = reMob.test(v); setErr('fLogin', !ok);
  if (!ok) { toast('Enter a valid mobile number', true); return; }
  S.loginMob = v; renderLogin(2); toast('OTP sent to +91 ' + fmtMob(v));
}
function verifyOtp() {
  const code = $$('#otpBoxes input').map(i => i.value).join('');
  if (!/^\d{6}$/.test(code)) { $('#otpErr').innerHTML = '<span style="color:var(--red-600);font-weight:650">Enter all 6 digits</span>'; $('#otpBoxes').classList.remove('shake'); void $('#otpBoxes').offsetWidth; $('#otpBoxes').classList.add('shake'); return; }
  clearInterval(otpTimer);
  S.user = { mobile: S.loginMob }; store.set('pp_user', S.user);
  closeSheet('loginSheet'); updateHeader(); toast('Signed in · Welcome to PayPrime!');
  if (S.view === 'orders') renderOrders();
}
function updateHeader() {
  const b = $('#signinBtn'), m = $('#acctMenu');
  if (S.user) {
    b.className = 'signin-btn user'; b.setAttribute('aria-label', 'Account menu'); b.setAttribute('aria-haspopup', 'menu');
    b.innerHTML = '<span class="avatar">' + ic('user') + '</span><span class="d-only">Account</span>';
    m.innerHTML = `<div class="am-top"><b>+91 ${fmtMob(S.user.mobile)}</b><small>PayPrime member · ₹${S.cashback} cashback</small></div><a href="#/orders" data-act="menu-close">${ic('orders')}My Orders</a><button data-act="logout">${ic('logout')}Sign Out</button>`;
  } else {
    b.className = 'signin-btn'; b.removeAttribute('aria-haspopup'); b.setAttribute('aria-label', 'Sign in');
    b.innerHTML = ic('user') + '<span>Sign In</span>'; m.classList.remove('open');
  }
}

/* ---------- universal search ---------- */
const IDX = [];
Object.keys(OPS).forEach(o => {
  IDX.push({ k: 'Recharge', label: OPS[o].name + ' Prepaid Recharge', sub: 'Mobile recharge · plans from ₹19', kw: 'mobile prepaid plan', logo: opLogo(o), act: () => { S.rc.op = o; S.rc.manualOp = true; S.rc.mode = 'prepaid'; go('#/recharge/prepaid'); } });
  IDX.push({ k: 'Postpaid', label: OPS[o].name + ' Postpaid Bill', sub: 'Fetch & pay postpaid bill', kw: 'mobile postpaid bill pay', logo: opLogo(o), act: () => { S.rc.op = o; S.rc.manualOp = true; S.rc.mode = 'postpaid'; go('#/recharge/postpaid'); } });
});
Object.keys(DTH_OPS).forEach(o => IDX.push({ k: 'DTH', label: DTH_OPS[o].name + ' DTH Recharge', sub: 'DTH packs from ₹249', kw: 'dth tv recharge', logo: opLogo(o, true), act: () => { S.rc.dop = o; S.rc.mode = 'dth'; go('#/recharge/dth'); } }));
CATS.forEach(c => IDX.push({ k: 'Category', label: c.name, sub: c.id === 'prepaid' || c.id === 'dth' ? 'Recharge' : 'Pay bill on BBPS', kw: c.kw, logo: '<span class="op-logo" style="background:' + c.t + ';color:' + c.c + '">' + ic(c.icon).replace('<svg', '<svg style="width:19px;height:19px"') + '</span>', act: () => go(c.id === 'prepaid' ? '#/recharge/prepaid' : c.id === 'dth' ? '#/recharge/dth' : '#/bills/' + c.id) }));
Object.values(BILLERS).flat().forEach(b => IDX.push({ k: 'Biller', label: b.name, sub: BILL[b.cat].label + ' · ' + b.region, kw: CAT[b.cat].kw + ' ' + b.ab, logo: bLogo(b, 'op-logo'), act: () => { S.bill.cat = b.cat; S.bill.q = ''; if (S.bill.biller !== b.id) { S.bill.biller = b.id; S.bill.fetched = null; S.bill.vals = {}; } go('#/bills/' + b.cat); } }));
GC.forEach(b => IDX.push({ k: 'Gift Card', label: b.name + ' Gift Card', sub: discLabel(b) + ' · ' + b.cat, kw: 'gift card voucher e-gift ' + b.cat, logo: gcLogo(b).replace('lg mini-v', 'op-logo lg mini-v'), act: () => openGift(b.id) }));
IDX.forEach(it => { it.hay = (it.label + ' ' + it.sub + ' ' + it.kw).toLowerCase(); });
const POPULAR = ['Jio Prepaid Recharge', 'Electricity', 'Amazon Pay Gift Card', 'FASTag', 'TP Central Odisha Distribution Ltd (TPCODL)', 'Swiggy Gift Card'].map(l => IDX.find(i => i.label === l)).filter(Boolean);
const reEsc = s => s.replace(/[.*+?^|()[\]{}\\$]/g, '\\$&');
function searchIdx(q) {
  const toks = q.toLowerCase().split(/\s+/).filter(t => t && !['recharge', 'bill', 'pay', 'voucher', 'card', 'gift'].includes(t) || false);
  const all = q.toLowerCase().split(/\s+/).filter(Boolean);
  const use = toks.length ? toks : all;
  return IDX.map(it => {
    if (!use.every(t => it.hay.includes(t))) return null;
    let s = 0; const L = it.label.toLowerCase();
    if (L.startsWith(use[0])) s += 6; if (L.includes(use[0])) s += 3;
    all.forEach(t => { if (it.hay.includes(t)) s += 1; });
    if (/recharge/.test(q) && /Recharge|DTH/.test(it.k)) s += 3;
    if (/bill/.test(q) && (it.k === 'Category' || it.k === 'Biller' || it.k === 'Postpaid')) s += 3;
    if (/voucher|gift/.test(q) && it.k === 'Gift Card') s += 4;
    if (it.k === 'Category') s += 1;
    return { it, s };
  }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 8).map(x => x.it);
}
function hl(label, q) {
  const s = esc(label), t = (q || '').trim().split(/\s+/).filter(x => x.length > 1).sort((a, b) => b.length - a.length)[0];
  return t ? s.replace(new RegExp('(' + reEsc(esc(t)) + ')', 'i'), '<mark>$1</mark>') : s;
}
function attachSearch(inp, list, sheet) {
  let items = [], idx = -1;
  const draw = () => {
    const q = inp.value.trim();
    items = q ? searchIdx(q) : POPULAR; idx = -1;
    list.innerHTML = (q ? '' : '<div class="sg-head">Popular right now</div>') + (items.length ? items.map((it, i) => `<div class="sg-item" role="option" id="${list.id}-${i}" data-i="${i}">${it.logo}<div class="sg-txt"><b>${hl(it.label, q)}</b><small>${esc(it.sub)}</small></div><span class="sg-kind">${it.k}</span></div>`).join('') : `<div class="sg-empty">No results for “${esc(q)}”. Try “Jio”, “electricity” or “Amazon”.</div>`);
    list.classList.add('open'); inp.setAttribute('aria-expanded', 'true');
  };
  const pick = i => { const it = items[i]; if (!it) return; list.classList.remove('open'); inp.value = ''; inp.blur(); if (sheet) closeSheet(sheet); it.act(); };
  const mark = () => $$('.sg-item', list).forEach((el, i) => { el.classList.toggle('active', i === idx); if (i === idx) { el.scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', el.id); } });
  inp.addEventListener('focus', draw);
  inp.addEventListener('input', draw);
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(items.length - 1, idx + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(0, idx - 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(idx < 0 ? 0 : idx); }
    else if (e.key === 'Escape') { list.classList.remove('open'); inp.blur(); }
  });
  list.addEventListener('mousedown', e => { const it = e.target.closest('.sg-item'); if (!it) return; e.preventDefault(); pick(+it.dataset.i); });
  if (!sheet) inp.addEventListener('blur', () => setTimeout(() => { list.classList.remove('open'); inp.setAttribute('aria-expanded', 'false'); }, 150));
  return draw;
}

/* ---------- events ---------- */
const ACT = {
  'demo-dth': () => { S.rc.sub = '1023456789'; const i = $('#dthSub'); i.value = S.rc.sub; setErr('fSub', false); renderDthInfo(); },
  'demo-post': () => { S.rc.num = '9876543210'; const i = $('#rcNum'); i.value = S.rc.num; onRcNum(i); },
  'rc-amt': rcCustomAmt,
  'post-fetch': postFetch,
  'pay-post': payPostpaid,
  'demo-bill': () => { BILL[S.bill.cat].fields.forEach(fd => { S.bill.vals[fd.k] = fd.demo; const i = $('[data-bf="' + fd.k + '"]'); if (i) i.value = fd.demo; setErr('bf-' + fd.k, false); }); },
  'fetch-bill': fetchBill,
  'pay-bill': payBill,
  'gift-proceed': giftProceed,
  'promo-apply': () => applyPromo(($('#promoIn') || {}).value),
  'promo-quick': () => applyPromo('PAYPRIME'),
  'promo-remove': () => { S.promo = null; renderPromo(); updateTotals(); },
  'pay': pay,
  'rc-orders': () => { closeSheet('rcSheet'); go('#/orders'); },
  'rc-download': el => downloadReceipt(el.dataset.id),
  'login': openLogin,
  'otp-send': sendOtp, 'otp-verify': verifyOtp, 'otp-edit': () => renderLogin(1),
  'otp-resend': () => { renderLogin(2); toast('OTP re-sent'); },
  'logout': () => { S.user = null; store.set('pp_user', null); updateHeader(); toast('Signed out'); if (S.view === 'orders') renderOrders(); },
  'menu-close': () => $('#acctMenu').classList.remove('open'),
  'cashback': () => toast('You have ₹' + S.cashback.toLocaleString('en-IN') + ' cashback · Earn up to 1.5% on every order'),
  'promo-gift': () => go('#/gift'),
  'promo-bills': () => go('#/bills/electricity'),
  'promo-bbps': () => go('#/bills/electricity'),
  'support': () => toast('24x7 support: support@payprime.in')
};
function onRcNum(i) {
  i.value = i.value.replace(/\D/g, '').slice(0, 10);
  const was = S.rc.num; S.rc.num = i.value; setErr('fNum', false);
  if (S.rc.num.length === 10 && was.length !== 10 || (S.rc.num.length === 10 && was !== S.rc.num)) {
    S.rc.post = null;
    if (!S.rc.manualOp || was.length === 10) { const d = detectOp(S.rc.num); S.rc.op = d.op; if (S.rc.mode === 'prepaid') S.rc.circle = d.circle; S.rc.manualOp = false; const c = $('#rcCircle'); if (c) c.value = S.rc.circle; }
    renderOps(); renderPlans();
  }
  renderDetect();
}
document.addEventListener('click', e => {
  const t = e.target; let el;
  const menu = $('#acctMenu');
  if (menu.classList.contains('open') && !t.closest('#acctMenu') && !t.closest('#signinBtn')) menu.classList.remove('open');
  if ((el = t.closest('[data-copy]'))) { copyText(el.dataset.copy, el); return; }
  if ((el = t.closest('#signinBtn'))) { if (S.user) { updateHeader(); menu.classList.toggle('open'); } else openLogin(); return; }
  if ((el = t.closest('#mSearchBtn'))) { openSheet('srchSheet'); const i = $('#mSearchInput'); i.value = ''; mDraw(); setTimeout(() => i.focus(), 120); return; }
  if ((el = t.closest('[data-q]'))) { const i = $('#heroSearch'); i.value = el.dataset.q; i.focus(); heroDraw(); return; }
  if ((el = t.closest('[data-cat]'))) { const id = el.dataset.cat; go(id === 'prepaid' ? '#/recharge/prepaid' : id === 'dth' ? '#/recharge/dth' : '#/bills/' + id); return; }
  if ((el = t.closest('[data-gc]'))) { openGift(el.dataset.gc); return; }
  if ((el = t.closest('[data-rcmode]'))) { S.rc.pq = ''; go('#/recharge/' + el.dataset.rcmode); return; }
  if ((el = t.closest('[data-op]'))) { S.rc.op = el.dataset.op; S.rc.manualOp = true; S.rc.post = null; renderOps(); renderDetect(); renderPlans(); return; }
  if ((el = t.closest('[data-dop]'))) { S.rc.dop = el.dataset.dop; $$('#dthOps .op').forEach(b => { const on = b.dataset.dop === S.rc.dop; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); renderDthInfo(); renderPlans(); return; }
  if ((el = t.closest('[data-ptab]'))) { if (S.rc.mode === 'dth') S.rc.dtab = el.dataset.ptab; else S.rc.tab = el.dataset.ptab; S.rc.pq = ''; renderPlans(); return; }
  if ((el = t.closest('[data-plan]'))) { const p = S.rc.list[+el.dataset.plan]; if (p) rechargeOrder(p); return; }
  if ((el = t.closest('[data-bcat]'))) { go('#/bills/' + el.dataset.bcat); return; }
  if ((el = t.closest('[data-biller]'))) { selectBiller(el.dataset.biller); return; }
  if ((el = t.closest('[data-gcat]'))) { S.gift.cat = el.dataset.gcat; renderGiftStore(); return; }
  if ((el = t.closest('[data-ofilter]'))) { S.ofilter = el.dataset.ofilter; renderOrders(); return; }
  if ((el = t.closest('[data-denom]'))) { S.gc.amt = +el.dataset.denom; renderGiftSheet(); return; }
  if ((el = t.closest('[data-qty]'))) { S.gc.qty = Math.min(10, Math.max(1, S.gc.qty + +el.dataset.qty)); $('#gcQty').textContent = S.gc.qty; const q = $$('[data-qty]'); q[0].disabled = S.gc.qty <= 1; q[1].disabled = S.gc.qty >= 10; updateGiftCalc(); return; }
  if ((el = t.closest('[data-gmode]'))) { S.gc.mode = el.dataset.gmode; renderGiftSheet(); if (S.gc.mode === 'gift') setTimeout(() => { const n = $('#gName'); if (n) n.focus({ preventScroll: true }); }, 50); return; }
  if ((el = t.closest('[data-pm]'))) { S.pay.m = el.dataset.pm; renderPM(); return; }
  if ((el = t.closest('[data-upi]'))) { S.pay.app = el.dataset.upi; S.pay.upiId = ''; renderPM(); return; }
  if ((el = t.closest('[data-bank]'))) { S.pay.bank = el.dataset.bank; renderPM(); return; }
  if ((el = t.closest('[data-repeat]'))) { repeatOrder(el.dataset.repeat); return; }
  if ((el = t.closest('[data-view-rec]')) || (el = t.closest('[data-rec]'))) { const r = S.orders.find(o => o.id === (el.dataset.viewRec || el.dataset.rec)); if (r) openReceipt(r, false); return; }
  if ((el = t.closest('[data-close]'))) { closeSheet(el.dataset.close); return; }
  if ((el = t.closest('[data-act]'))) { const f = ACT[el.dataset.act]; if (f) f(el, e); }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('.ord')) { e.preventDefault(); t.click(); }
  if (e.key === 'Enter') {
    if (t.id === 'rcNum' && S.rc.mode === 'postpaid') postFetch();
    if (t.id === 'rcAmt') rcCustomAmt();
    if (t.matches && t.matches('[data-bf]')) fetchBill();
    if (t.id === 'promoIn') applyPromo(t.value);
    if (t.id === 'loginMob') sendOtp();
    if (t.id === 'gcCustom') t.blur();
  }
  if (e.key === 'Backspace' && t.closest && t.closest('#otpBoxes') && !t.value) { const p = t.previousElementSibling; if (p) { p.focus(); p.value = ''; } }
});
document.addEventListener('input', e => {
  const t = e.target;
  switch (t.id) {
    case 'rcNum': onRcNum(t); return;
    case 'dthSub': t.value = t.value.replace(/\D/g, '').slice(0, 11); S.rc.sub = t.value; setErr('fSub', false); renderDthInfo(); return;
    case 'rcAmt': t.value = t.value.replace(/\D/g, '').slice(0, 5); return;
    case 'planQ': S.rc.pq = t.value; $('#planGrid').innerHTML = planGridHTML(); return;
    case 'billerQ': S.bill.q = t.value; renderBillerList(); return;
    case 'gcQ': S.gift.q = t.value; renderGcGrid(); return;
    case 'gcCustom': { t.value = t.value.replace(/\D/g, '').slice(0, 5); const v = +t.value; if (v) { S.gc.amt = v; $$('.denom').forEach(d => d.classList.toggle('on', +d.dataset.denom === v)); t.closest('.custom-amt').classList.toggle('on', !DENOMS.includes(v)); } else { S.gc.amt = 0; $$('.denom').forEach(d => d.classList.remove('on')); } updateGiftCalc(); return; }
    case 'gName': S.gc.to.name = t.value; setErr('gfName', false); return;
    case 'gTo': S.gc.to.contact = t.value; setErr('gfTo', false); return;
    case 'gNote': S.gc.to.note = t.value; $('#gNoteCnt').textContent = t.value.length + '/150'; return;
    case 'promoIn': t.value = t.value.toUpperCase().replace(/\s/g, ''); return;
    case 'coContact': setErr('fContact', false); return;
    case 'upiId': S.pay.upiId = t.value.trim(); S.pay.app = t.value.trim() ? 'upiid' : 'gpay'; $$('.upi-app').forEach(a => a.classList.toggle('on', a.dataset.upi === S.pay.app)); setErr('fUpi', false); return;
    case 'cardNum': t.value = t.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); S.pay.card = t.value; setErr('fCard', false); return;
    case 'cardExp': { let v = t.value.replace(/\D/g, '').slice(0, 4); if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2); t.value = v; S.pay.exp = v; setErr('fExp', false); return; }
    case 'cardCvv': t.value = t.value.replace(/\D/g, '').slice(0, 4); setErr('fCvv', false); return;
    case 'cardName': S.pay.cname = t.value; setErr('fCname', false); return;
    case 'loginMob': t.value = t.value.replace(/\D/g, '').slice(0, 10); setErr('fLogin', false); return;
    case 'billPayAmt': { const v = parseFloat(t.value) || 0; const b = $('#payBillBtn'); if (b) b.textContent = 'Pay Bill · ' + inr(v); return; }
  }
  if (t.matches('[data-bf]')) { S.bill.vals[t.dataset.bf] = t.dataset.upper ? t.value.toUpperCase().replace(/\s/g, '') : t.value.trim(); setErr('bf-' + t.dataset.bf, false); return; }
  if (t.closest('#otpBoxes')) { t.value = t.value.replace(/\D/g, '').slice(-1); if (t.value && t.nextElementSibling) t.nextElementSibling.focus(); $('#otpErr').textContent = ''; if ($$('#otpBoxes input').every(i => i.value)) verifyOtp(); }
});
document.addEventListener('paste', e => {
  const t = e.target; if (!t.closest || !t.closest('#otpBoxes')) return;
  const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!d) return;
  e.preventDefault(); const ins = $$('#otpBoxes input'); d.split('').forEach((c, i) => { if (ins[i]) ins[i].value = c; }); (ins[d.length] || ins[5]).focus(); if (d.length === 6) verifyOtp();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'rcCircle') { S.rc.circle = t.value; renderDetect(); renderPlans(); }
  if (t.id === 'nbOther') { S.pay.bank = t.value; $$('.bank').forEach(b => b.classList.toggle('on', b.dataset.bank === t.value)); }
});

/* ---------- init ---------- */
loadOrders();
renderHome(); updateHeader(); updateCashback();
attachSearch($('#gsearchInput'), $('#gsearchList'));
const heroDraw = attachSearch($('#heroSearch'), $('#heroList'));
const mDraw = attachSearch($('#mSearchInput'), $('#mSearchList'), 'srchSheet');
route();
window.PayPrime = { S, go, openGift, openCheckout, openReceipt, repeatOrder };
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
})();
