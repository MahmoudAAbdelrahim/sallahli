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
