import Link from 'next/link';
import { FOOTER_LINKS, SHOP } from '@/lib/site-info';
import { IconLogo } from './Icons';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="shell foot-in">
        <div className="foot-grid">
          <div className="foot-brand">
            <div className="row" style={{ gap: 8 }}>
              <span className="brand-mark"><IconLogo size={17} /></span>
              <span className="foot-name">
                {SHOP.name}
                <small>{SHOP.city}</small>
              </span>
            </div>
            <p className="foot-text">{SHOP.tagline}</p>
            <div className="foot-chips">
              <span className="foot-chip">ضمان مكتوب 3 شهور</span>
              <span className="foot-chip">فحص قبل الشغل</span>
              <span className="foot-chip">استلام من البيت</span>
            </div>
          </div>

          <nav className="foot-col" aria-label="روابط الموقع">
            <h2 className="foot-title">روابط سريعة</h2>
            <ul className="foot-list foot-list--links">
              {FOOTER_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="foot-col">
            <h2 className="foot-title">تواصل معانا</h2>
            <ul className="foot-list">
              <li>
                <a href={SHOP.phoneHref} className="foot-strong num">{SHOP.phone}</a>
                <span className="foot-note">اتصال أو واتساب</span>
              </li>
              <li>
                <a href={SHOP.whatsappHref} className="foot-link">كلّمنا على واتساب</a>
              </li>
              <li>
                <span className="foot-strong">{SHOP.address}</span>
                <span className="foot-note">{SHOP.areas}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="foot-legal">
          <span>© {new Date().getFullYear()} {SHOP.name} · {SHOP.city}</span>
          <span>{SHOP.legal}</span>
          <span>{SHOP.platform}</span>
        </div>
      </div>
    </footer>
  );
}
