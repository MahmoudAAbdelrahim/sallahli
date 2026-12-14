import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--line)', marginTop: 28, padding: '26px 0 40px' }}>
      <div className="shell stack" style={{ gap: 14 }}>
        <div className="row between wrap" style={{ gap: 14 }}>
          <div className="stack" style={{ gap: 4 }}>
            <b>صلّحلي · أسيوط</b>
            <span className="small dim">صيانة أجهزة بضمان مكتوب، واستلام من البيت.</span>
          </div>
          <div className="row wrap small" style={{ gap: 14 }}>
            <Link href="/repair">اطلب صيانة</Link>
            <Link href="/track">تتبع طلب</Link>
            <Link href="/pricing">الأسعار</Link>
            <Link href="/technicians">الفنيين</Link>
            <Link href="/login">دخول</Link>
          </div>
        </div>
        <p className="tiny dim">© {new Date().getFullYear()} صلّحلي. كل الأسعار بالجنيه المصري وتشمل الضريبة.</p>
      </div>
    </footer>
  );
}
