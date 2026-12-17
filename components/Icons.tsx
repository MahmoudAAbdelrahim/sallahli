type P = { size?: number; className?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const IconWrench = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M14.7 6.3a4 4 0 1 0 5 5L21 21H3l9.6-9.6-1-1L21 3l-6.3 3.3Z" /></svg>
);
export const IconHome = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></svg>
);
export const IconCart = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.5 12h11L21 7H6" /></svg>
);
export const IconChat = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M21 12a8 8 0 0 1-8 8H7l-4 3v-6.5A8 8 0 0 1 11 4h2a8 8 0 0 1 8 8Z" /></svg>
);
export const IconBox = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3 8.5 12 3l9 5.5V16L12 21 3 16V8.5Z" /><path d="M3 8.5 12 14l9-5.5M12 14v7" /></svg>
);
export const IconChart = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
);
export const IconUser = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="8" r="3.6" /><path d="M4.5 21c1.2-4 4-6 7.5-6s6.3 2 7.5 6" /></svg>
);
export const IconUsers = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="9" cy="8" r="3.2" /><path d="M2.5 20c1-3.6 3.4-5.4 6.5-5.4S14.5 16.4 15.5 20" /><path d="M16 5.4A3.2 3.2 0 0 1 16 11" /><path d="M17.5 14.8c2.2.6 3.6 2.3 4 5.2" /></svg>
);
export const IconSun = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" /></svg>
);
export const IconMoon = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /></svg>
);
export const IconArrow = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></svg>
);
export const IconShield = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 3 5 6v6c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>
);
export const IconCamera = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3 8h3l1.5-2h9L18 8h3v12H3V8Z" /><circle cx="12" cy="14" r="3.2" /></svg>
);
export const IconTruck = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M2 6h11v11H2z" /><path d="M13 10h4l4 4v3h-8" /><circle cx="6.5" cy="18.5" r="1.6" /><circle cx="17" cy="18.5" r="1.6" /></svg>
);
export const IconImage = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="m4 18 5-5 4 4 3-3 4 4" /></svg>
);
export const IconCheck = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="m4 12.5 5 5L20 6.5" /></svg>
);
export const IconLogout = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M15 4h4v16h-4" /><path d="M11 8l-4 4 4 4M7 12h9" /></svg>
);
export const IconPlus = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconStar = ({ size = 14, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6L12 16.8 6.6 19.6l1.2-6L3.3 9.4l6.1-.8L12 3Z" /></svg>
);
export const IconLogo = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M14.7 6.3a4 4 0 1 0 5 5L21 21H3l9.6-9.6-1-1L21 3l-6.3 3.3Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
  </svg>
);
export const IconStore = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 9h16v11H4z" /><path d="M3 9l2-5h14l2 5" /><path d="M9 20v-6h6v6" /></svg>
);
export const IconHeadset = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><path d="M4 14h2.5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4Z" /><path d="M20 14h-2.5a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1H19a1 1 0 0 0 1-1v-4Z" /><path d="M17 19a3 3 0 0 1-3 2h-2" /></svg>
);
export const IconWallet = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18" /><circle cx="16.5" cy="14.5" r="1.2" /></svg>
);
export const IconBell = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M6 9a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 13 6 9Z" /><path d="M10 18a2 2 0 0 0 4 0" /></svg>
);
export const IconSearch = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
);
export const IconFilter = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 7h16M7 12h10M10 17h4" /></svg>
);
export const IconCopy = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M15 5H6a2 2 0 0 0-2 2v9" /></svg>
);
export const IconShare = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 3v12" /><path d="m7.5 7.5 4.5-4.5 4.5 4.5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
);
export const IconPin = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" /><circle cx="12" cy="10" r="2.6" /></svg>
);
export const IconClock = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);
export const IconTag = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12.5 3H21v8.5L11 21.5 2.5 13 12.5 3Z" /><circle cx="17" cy="7" r="1.4" /></svg>
);
export const IconGrid = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></svg>
);
export const IconDevice = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M10.5 5.5h3" /></svg>
);
export const IconDoc = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 13h6M9 17h4" /></svg>
);
export const IconAlert = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 4 2.8 20h18.4L12 4Z" /><path d="M12 10v4.5M12 17.5v.5" /></svg>
);
export const IconReturn = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 9h11a5 5 0 0 1 0 10H8" /><path d="m8 5-4 4 4 4" /></svg>
);
