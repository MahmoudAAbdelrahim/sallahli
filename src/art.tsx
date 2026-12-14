import React from 'react';

type IconProps = { size?: number; className?: string };

function Icon({ size = 22, className, children, viewBox = '0 0 24 24' }: IconProps & { children: React.ReactNode; viewBox?: string }) {
    return (
        <svg width={size} height={size} viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
            {children}
        </svg>
    );
}

export const IconWrench = (p: IconProps) => (
    <Icon {...p}>
        <path d="M14.7 6.3a3.6 3.6 0 0 0 4.8 4.8l-8.1 8.1a2.6 2.6 0 0 1-3.7-3.7z" />
        <path d="M6.5 3.5 8 7l3.5 1.5L8 10 6.5 13.5 5 10 1.5 8.5 5 7z" />
    </Icon>
);

export const IconCart = (p: IconProps) => (
    <Icon {...p}>
        <path d="M3 4h2.2l2.3 10.4h9.6L19 7H6" />
        <circle cx="9" cy="19" r="1.4" />
        <circle cx="16.5" cy="19" r="1.4" />
    </Icon>
);

export const IconChat = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 5h16v10H9l-4 4v-4H4z" />
        <path d="M8 9h8M8 12h5" />
    </Icon>
);

export const IconShield = (p: IconProps) => (
    <Icon {...p}>
        <path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z" />
        <path d="M9 12l2.2 2.2L15.5 10" />
    </Icon>
);

export const IconCamera = (p: IconProps) => (
    <Icon {...p}>
        <path d="M3 8h3.5L8 6h8l1.5 2H21v11H3z" />
        <circle cx="12" cy="13.5" r="3.2" />
    </Icon>
);

export const IconTruck = (p: IconProps) => (
    <Icon {...p}>
        <path d="M2 6h11v10H2z" />
        <path d="M13 9h4l4 4v3h-8z" />
        <circle cx="6" cy="18" r="1.6" />
        <circle cx="17" cy="18" r="1.6" />
    </Icon>
);

export const IconPin = (p: IconProps) => (
    <Icon {...p}>
        <path d="M12 21s6.5-6.1 6.5-10.5A6.5 6.5 0 0 0 5.5 10.5C5.5 14.9 12 21 12 21z" />
        <circle cx="12" cy="10.3" r="2.3" />
    </Icon>
);

export const IconStar = ({ size = 18, filled = false }: IconProps & { filled?: boolean }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3.6l2.6 5.3 5.9.8-4.3 4.2 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z" />
    </svg>
);

export const IconBadge = (p: IconProps) => (
    <Icon {...p}>
        <circle cx="12" cy="9.5" r="5.5" />
        <path d="M8.5 14.2 7 21l5-2.2L17 21l-1.5-6.8" />
        <path d="M10 9.6l1.5 1.5 2.6-2.7" />
    </Icon>
);

export const IconCheck = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 12.5l5 5L20 6.5" />
    </Icon>
);

export const IconSun = (p: IconProps) => (
    <Icon {...p} size={p.size ?? 16}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
    </Icon>
);

export const IconMoon = (p: IconProps) => (
    <Icon {...p} size={p.size ?? 16}>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </Icon>
);

export const IconArrow = (p: IconProps) => (
    <Icon {...p} size={p.size ?? 16}>
        <path d="M4 12h15" />
        <path d="M13.5 6.5 20 12l-6.5 5.5" />
    </Icon>
);

export const IconClock = (p: IconProps) => (
    <Icon {...p}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
    </Icon>
);

export const IconMap = (p: IconProps) => (
    <Icon {...p}>
        <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" />
        <path d="M9 4v13.5M15 6.5V20" />
    </Icon>
);

export const IconGauge = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 17a8 8 0 1 1 16 0" />
        <path d="M12 17l4.2-5" />
    </Icon>
);

export const IconHome = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 10.5 12 4l8 6.5" />
        <path d="M6 9.6V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.6" />
        <path d="M10 20v-4.5h4V20" />
    </Icon>
);

/* device glyphs, drawn as line art for the market and the hero */

export const GlyphPhone = (p: IconProps) => (
    <Icon {...p}>
        <rect x="6.5" y="2.5" width="11" height="19" rx="1.6" />
        <path d="M10.5 5.5h3" />
        <path d="M11 18.5h2" />
    </Icon>
);

export const GlyphLaptop = (p: IconProps) => (
    <Icon {...p}>
        <rect x="4" y="5" width="16" height="10.5" rx="1" />
        <path d="M2 18.5h20" />
    </Icon>
);

export const GlyphTablet = (p: IconProps) => (
    <Icon {...p}>
        <rect x="4.5" y="3" width="15" height="18" rx="1.4" />
        <path d="M10.5 18h3" />
    </Icon>
);

export const GlyphMonitor = (p: IconProps) => (
    <Icon {...p}>
        <rect x="2.5" y="4" width="19" height="12" rx="1" />
        <path d="M9 20h6M12 16v4" />
    </Icon>
);

export const GlyphAppliance = (p: IconProps) => (
    <Icon {...p}>
        <rect x="5" y="2.5" width="14" height="19" rx="1.2" />
        <circle cx="12" cy="13" r="4.5" />
        <path d="M8 6h8" />
    </Icon>
);

export const GlyphBattery = (p: IconProps) => (
    <Icon {...p}>
        <rect x="2.5" y="7" width="17" height="10" rx="1.2" />
        <path d="M21.5 10.5v3" />
        <path d="M6 10.5v3M9.5 10.5v3M13 10.5v3" />
    </Icon>
);

export const GlyphScreen = (p: IconProps) => (
    <Icon {...p}>
        <rect x="2.5" y="4.5" width="19" height="15" rx="1" />
        <path d="M8 20h8" />
        <path d="M6 8h4M6 11h2" />
    </Icon>
);

export const GlyphChip = (p: IconProps) => (
    <Icon {...p}>
        <rect x="7" y="7" width="10" height="10" rx="1" />
        <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
    </Icon>
);

export const GlyphCharger = (p: IconProps) => (
    <Icon {...p}>
        <path d="M7 3v5M17 3v5" />
        <path d="M5 8h14v3a7 7 0 0 1-7 7 7 7 0 0 1-7-7z" />
        <path d="M12 18v3" />
    </Icon>
);

export const GLYPHS: Record<string, (p: IconProps) => JSX.Element> = {
    phone: GlyphPhone,
    laptop: GlyphLaptop,
    tablet: GlyphTablet,
    monitor: GlyphMonitor,
    appliance: GlyphAppliance,
    battery: GlyphBattery,
    screen: GlyphScreen,
    chip: GlyphChip,
    charger: GlyphCharger,
};

export function Glyph({ kind, size = 34 }: { kind: string; size?: number }) {
    const Component = GLYPHS[kind] ?? GlyphPhone;
    return <Component size={size} />;
}

/* the brand mark: a device outline crossed by a repair rule */

export function LogoMark({ size = 18 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
            <rect x="5" y="2.5" width="14" height="19" />
            <path d="M5 16.5h14" />
            <path d="M9 6.5h6" />
        </svg>
    );
}

/* before / after panels for the tracking screen */

export function BeforeArt() {
    return (
        <svg viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <rect x="38" y="6" width="44" height="78" rx="4" />
            <path d="M52 6h16" />
            <path d="M53 24l-7-9M53 24l-10 2M53 24l-6 9M53 24l4 10M53 24l10 4M53 24l9-6M53 24l3-11" strokeWidth="1.3" />
            <path d="M44 33l6 4 4-5 6 5 5-3" strokeWidth="1.1" />
            <path d="M46 40l8 3 5-4 7 3" strokeWidth="1.1" />
        </svg>
    );
}

export function AfterArt() {
    return (
        <svg viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <rect x="38" y="6" width="44" height="78" rx="4" />
            <path d="M52 6h16" />
            <path d="M50 44l7 7 14-16" strokeWidth="1.6" />
            <circle cx="86" cy="24" r="9" />
            <path d="M82 24l3 3 6-6" />
        </svg>
    );
}
