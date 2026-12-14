import React from 'react';
import { l, useSite } from '../site';
import { AREAS } from '../data';
import { Btn, BtnLink, Field, Section } from '../ui';
import { IconBadge, IconCart, IconCheck, IconGauge, IconShield, IconWrench } from '../art';

export function Technicians() {
    const { t, lang } = useSite();
    const [kind, setKind] = React.useState('workshop');
    const [specialty, setSpecialty] = React.useState('');
    const [area, setArea] = React.useState('');
    const [name, setName] = React.useState('');
    const [years, setYears] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [error, setError] = React.useState('');
    const [sent, setSent] = React.useState(false);

    const kinds = [
        { key: 'workshop', name: l('ورشة', 'Workshop') },
        { key: 'centre', name: l('مركز صيانة', 'Repair centre') },
        { key: 'freelance', name: l('فني مستقل', 'Independent technician') },
    ];

    const specialties = [
        l('موبايلات', 'Phones'),
        l('لابتوبات', 'Laptops'),
        l('تابلت', 'Tablets'),
        l('أجهزة منزلية', 'Home appliances'),
    ];

    function submit() {
        setError('');
        if (!name.trim()) return setError(t(l('اكتب اسمك أو اسم الورشة.', 'Enter your name or the workshop name.')));
        if (!specialty) return setError(t(l('اختار التخصص.', 'Choose a specialty.')));
        if (!area) return setError(t(l('اختار الحي.', 'Choose your district.')));
        if (!/^01[0-9]{9}$/.test(phone.replace(/\s/g, ''))) return setError(t(l('رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.', 'The mobile number must be 11 digits starting with 01.')));
        setSent(true);
    }

    if (sent) {
        return (
            <div className="gz-wrap">
                <Section label={l('تم التسجيل', 'Registered')} title={l('وصلنا طلبك، والخطوة الجاية اختبار قصير.', 'We have your application, and the next step is a short test.')}>
                    <div className="gz-success">
                        <p className="gz-eyebrow">{t(l('الطلب', 'Application'))}</p>
                        <p className="gz-h3">{name} · {t(kinds.find((item) => item.key === kind)?.name ?? l('', ''))}</p>
                        <table className="gz-table">
                            <tbody>
                                <tr><td>{t(l('التخصص', 'Specialty'))}</td><td>{specialty}</td></tr>
                                <tr><td>{t(l('الحي', 'District'))}</td><td>{area}</td></tr>
                                <tr><td>{t(l('سنين الخبرة', 'Years of experience'))}</td><td>{years || t(l('غير مذكور', 'Not stated'))}</td></tr>
                                <tr><td>{t(l('الموبايل', 'Mobile'))}</td><td dir="ltr">{phone}</td></tr>
                            </tbody>
                        </table>
                        <p className="gz-small">{t(l('التسجيل ده تجريبي ومحفوظ في الصفحة بس، مفيش بيانات بتتبعت لأي مكان.', 'This registration is a demo kept in the page only; nothing is sent anywhere.'))}</p>
                        <div className="gz-actions">
                            <BtnLink to="/dashboard">{t(l('افتح لوحة الفني', 'Open the technician dashboard'))}</BtnLink>
                        </div>
                    </div>

                    <div className="gz-grid is-3">
                        <div className="gz-card"><p className="gz-kicker">01</p><p className="gz-body">{t(l('اختبار مختصر 20 دقيقة في التخصص اللي اخترته.', 'A 20-minute test in the specialty you chose.'))}</p></div>
                        <div className="gz-card"><p className="gz-kicker">02</p><p className="gz-body">{t(l('مراجعة سجل الشغل أو الورشة، ورقم ضريبي لو موجود.', 'A look at your work history or workshop, and a tax number if you have one.'))}</p></div>
                        <div className="gz-card"><p className="gz-kicker">03</p><p className="gz-body">{t(l('شارة موثّق وبداية استلام الطلبات.', 'The verified badge, then requests start arriving.'))}</p></div>
                    </div>
                </Section>
            </div>
        );
    }

    return (
        <div className="gz-wrap">
            <Section label={l('للفنيين', 'For technicians')} title={l('الطلبات بتيجي لك، مش بتدور عليها.', 'Requests come to you instead of you chasing them.')} intro={l('سجّل ورشتك أو نفسك، عدّي اختبار قصير، واستلم طلبات من أسيوط في نظام واحد للطلبات والمخزون والفواتير. الاشتراك 350 جنيه شهريًا، وأول 5 طلبات بدون عمولة.', 'Register yourself or your workshop, pass a short test, and take requests from across Assiut in one system for requests, stock and invoices. 350 EGP a month, with no commission on the first five requests.')}>
                <div className="gz-grid is-4">
                    <div className="gz-card"><p className="gz-kicker"><IconWrench size={15} /> {t(l('طلبات مباشرة', 'Direct requests'))}</p><p className="gz-small">{t(l('العميل بيدخل ويوصف العطل، وانت بتستلم.', 'The customer describes the fault and you receive it.'))}</p></div>
                    <div className="gz-card"><p className="gz-kicker"><IconCart size={15} /> {t(l('مخزون وفواتير', 'Stock and invoices'))}</p><p className="gz-small">{t(l('قطع الغيار والفواتير في نفس الشاشة.', 'Parts and invoices on the same screen.'))}</p></div>
                    <div className="gz-card"><p className="gz-kicker"><IconBadge size={15} /> {t(l('شارة موثّق', 'Verified badge'))}</p><p className="gz-small">{t(l('بعد اختبار مختصر، بتبان في كل طلب.', 'After a short test, shown on every request.'))}</p></div>
                    <div className="gz-card"><p className="gz-kicker"><IconGauge size={15} /> {t(l('ترتيب بالتقييم', 'Ranked by rating'))}</p><p className="gz-small">{t(l('الشغل الكويس بيرفع ترتيبك في النتائج.', 'Good work lifts you in the results.'))}</p></div>
                </div>

                <div className="gz-two">
                    <div className="gz-form">
                        <div className="gz-field">
                            <span className="gz-label">{t(l('انت إيه؟', 'What are you?'))}</span>
                            <div className="gz-choices">
                                {kinds.map((item) => (
                                    <button key={item.key} type="button" className="gz-choice" aria-pressed={kind === item.key} onClick={() => setKind(item.key)}>{t(item.name)}</button>
                                ))}
                            </div>
                        </div>
                        <Field label={l('الاسم أو اسم الورشة', 'Name or workshop name')}>
                            <input className="gz-input" value={name} onChange={(event) => setName(event.target.value)} placeholder={t(l('مثال: ورشة النور', 'For example: Al Nour workshop'))} />
                        </Field>
                        <div className="gz-field">
                            <span className="gz-label">{t(l('التخصص', 'Specialty'))}</span>
                            <div className="gz-choices">
                                {specialties.map((item) => (
                                    <button key={item.en} type="button" className="gz-choice" aria-pressed={specialty === item[lang]} onClick={() => setSpecialty(item[lang])}>{t(item)}</button>
                                ))}
                            </div>
                        </div>
                        <div className="gz-field">
                            <span className="gz-label">{t(l('الحي', 'District'))}</span>
                            <div className="gz-choices">
                                {AREAS.map((item) => (
                                    <button key={item.en} type="button" className="gz-choice" aria-pressed={area === item[lang]} onClick={() => setArea(item[lang])}>{t(item)}</button>
                                ))}
                            </div>
                        </div>
                        <div className="gz-grid is-2">
                            <Field label={l('سنين الخبرة', 'Years of experience')}>
                                <input className="gz-input" dir="ltr" inputMode="numeric" value={years} onChange={(event) => setYears(event.target.value)} placeholder="5" />
                            </Field>
                            <Field label={l('رقم الموبايل', 'Mobile number')}>
                                <input className="gz-input" dir="ltr" inputMode="numeric" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01xxxxxxxxx" />
                            </Field>
                        </div>
                        {error ? <p className="gz-error">{error}</p> : null}
                        <div className="gz-formfoot">
                            <Btn onClick={submit}>{t(l('ابعت الطلب', 'Send the application'))}</Btn>
                            <p className="gz-hint">{t(l('مفيش دفع هنا، والطلب تجريبي.', 'No payment here, and the application is a demo.'))}</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div className="gz-photo">
                            <img src="/img/shop.jpg" alt={t(l('ورشة صيانة في أسيوط', 'A repair workshop in Assiut'))} loading="lazy" width={800} height={600} />
                        </div>
                        <div className="gz-card is-panel">
                            <p className="gz-kicker"><IconShield size={15} /> {t(l('الاشتراك', 'The subscription'))}</p>
                            <p className="gz-plan-price">350<small>{t(l('جنيه / شهر', 'EGP / month'))}</small></p>
                            <ul className="gz-list">
                                <li><IconCheck size={14} />{t(l('بدون عمولة على أول 5 طلبات كل شهر', 'No commission on the first five requests each month'))}</li>
                                <li><IconCheck size={14} />{t(l('إلغاء في أي وقت، من غير غرامة', 'Cancel any time, with no penalty'))}</li>
                                <li><IconCheck size={14} />{t(l('الشارة والتقييم في كل طلب', 'The badge and rating on every request'))}</li>
                            </ul>
                        </div>
                        <div className="gz-note">
                            {t(l('لو انت فني مستقل من غير ورشة، نفس النظام شغال: طلبات، تتبع، وضمان مكتوب باسمك.', 'If you are an independent technician without a workshop, the same system works: requests, tracking and a written warranty in your name.'))}
                        </div>
                    </div>
                </div>
            </Section>
        </div>
    );
}
