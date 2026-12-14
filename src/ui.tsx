import React from 'react';
import { Link, NavLink } from '@instinct/files';
import { l, useSite, type L } from './site';
import { IconArrow, IconBadge, IconCart, IconGauge, IconHome, IconMoon, IconStar, IconSun, IconTruck, IconWrench, LogoMark } from './art';

export function Bar() {
    const { t, lang, setLang, theme, setTheme } = useSite();
    const [open, setOpen] = React.useState(false);
    const sections: { to: string; label: string; end?: boolean; icon: React.ComponentType<{ size?: number }> }[] = [
        { to: '/', label: t(l('الرئيسية', 'Home')), end: true, icon: IconHome },
        { to: '/repair', label: t(l('صيانة', 'Repair')), icon: IconWrench },
        { to: '/market', label: t(l('السوق', 'Market')), icon: IconCart },
        { to: '/track', label: t(l('تتبع الطلب', 'Track')), icon: IconTruck },
        { to: '/technicians', label: t(l('للفنيين', 'For technicians')), icon: IconBadge },
        { to: '/pricing', label: t(l('الأسعار', 'Pricing')), icon: IconGauge },
    ];
    const navLabel = t(l('أقسام الموقع', 'Site sections'));
    return (
        <header className="gz-bar">
            <Link to="/" className="gz-brand" aria-label={t(l('صلّحلي — الرئيسية', 'Sallahli — home'))}>
                <span className="gz-brand-mark"><LogoMark size={17} /></span>
                <span>
                    {t(l('صلّحلي', 'Sallahli'))}
                    <small>{t(l('أسيوط', 'Assiut'))}</small>
                </span>
            </Link>

            <nav className="gz-nav" aria-label={navLabel}>
                {sections.map((s) => (
                    <NavLink key={s.to} to={s.to} end={s.end} className={s.end ? 'is-home' : undefined}>{s.label}</NavLink>
                ))}
            </nav>

            <div className="gz-tools">
                <button
                    type="button"
                    className="gz-toggle"
                    onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                    aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
                >
                    {lang === 'ar' ? 'EN' : 'ع'}
                </button>
                <button
                    type="button"
                    className="gz-toggle"
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    aria-label={theme === 'dark' ? t(l('التبديل للوضع الفاتح', 'Switch to the light theme')) : t(l('التبديل للوضع الغامق', 'Switch to the dark theme'))}
                >
                    {theme === 'dark' ? <IconSun size={15} /> : <IconMoon size={15} />}
                    <span>{theme === 'dark' ? t(l('فاتح', 'Light')) : t(l('غامق', 'Dark'))}</span>
                </button>
                <button
                    type="button"
                    className="gz-menu-btn"
                    aria-expanded={open}
                    aria-label={navLabel}
                    onClick={() => setOpen((v) => !v)}
                >
                    <span className="gz-menu-bars" aria-hidden="true"><i /><i /><i /></span>
                </button>
            </div>

            <div className={'gz-scrim' + (open ? ' is-open' : '')} onClick={() => setOpen(false)} aria-hidden="true" />
            <div className={'gz-sheet' + (open ? ' is-open' : '')}>
                <nav className="gz-sheet-nav" aria-label={navLabel}>
                    {sections.map((s) => {
                        const Ico = s.icon;
                        return (
                            <NavLink key={s.to} to={s.to} end={s.end} className="gz-sheet-link" onClick={() => setOpen(false)}>
                                <span className="gz-sheet-ico" aria-hidden="true"><Ico size={15} /></span>
                                <span className="gz-sheet-txt">{s.label}</span>
                                <IconArrow size={13} className="gz-sheet-arrow" />
                            </NavLink>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}

export function Section({ num, label, title, intro, children }: { num?: string; label?: L; title?: L; intro?: L; children: React.ReactNode }) {
    const { t } = useSite();
    return (
        <section className="gz-section">
            <div className="gz-shead">
                <div className="gz-shead-row">
                    {num ? <span className="gz-shead-num">{num}</span> : null}
                    {label ? <p className="gz-eyebrow">{t(label)}</p> : null}
                </div>
                {title ? <h2 className="gz-h2">{t(title)}</h2> : null}
                {intro ? <p className="gz-lead">{t(intro)}</p> : null}
            </div>
            {children}
        </section>
    );
}

export function Btn({ children, onClick, variant = 'solid', small, type = 'button', disabled }: { children: React.ReactNode; onClick?: () => void; variant?: 'solid' | 'ghost'; small?: boolean; type?: 'button' | 'submit'; disabled?: boolean }) {
    const classes = ['gz-btn'];
    if (variant === 'ghost') classes.push('is-ghost');
    if (small) classes.push('is-small');
    return <button type={type} className={classes.join(' ')} onClick={onClick} disabled={disabled}>{children}</button>;
}

export function BtnLink({ to, children, variant = 'solid', small }: { to: string; children: React.ReactNode; variant?: 'solid' | 'ghost'; small?: boolean }) {
    const classes = ['gz-btn'];
    if (variant === 'ghost') classes.push('is-ghost');
    if (small) classes.push('is-small');
    return <Link to={to} className={classes.join(' ')}>{children}</Link>;
}

export function TextLink({ to, children }: { to: string; children: React.ReactNode }) {
    return <Link to={to} className="gz-link">{children}<IconArrow size={14} /></Link>;
}

export function Stars({ value, onChange, size = 22 }: { value: number; onChange?: (value: number) => void; size?: number }) {
    const { t } = useSite();
    return (
        <div className="gz-stars" role={onChange ? 'group' : undefined} aria-label={onChange ? t(l('تقييم الفني', 'Rate the technician')) : undefined}>
            {[1, 2, 3, 4, 5].map((n) => (
                <button
                    key={n}
                    type="button"
                    className={`gz-star${n <= value ? ' is-on' : ''}`}
                    onClick={onChange ? () => onChange(n) : undefined}
                    disabled={!onChange}
                    aria-label={t(l(`${n} من 5`, `${n} of 5`))}
                >
                    <IconStar size={size} filled={n <= value} />
                </button>
            ))}
        </div>
    );
}

export function Field({ label, children }: { label: L; children: React.ReactNode }) {
    const { t } = useSite();
    return (
        <label className="gz-field">
            <span className="gz-label">{t(label)}</span>
            {children}
        </label>
    );
}

export function Note({ children }: { children: React.ReactNode }) {
    return <p className="gz-note">{children}</p>;
}

export function money(value: number) {
    return value.toLocaleString('en-US');
}
