import React from 'react';
import { l, useSite, useStore, type Request } from '../site';
import { AREAS, DEVICES, DEVICE_NAMES, FAULT_NAMES, PICKUP } from '../data';
import { Btn, BtnLink, Field, Section } from '../ui';
import { Glyph, IconCheck, IconClock, IconShield } from '../art';

export function Repair() {
    const { t, lang } = useSite();
    const { add, requests } = useStore();
    const [step, setStep] = React.useState(0);
    const [deviceKey, setDeviceKey] = React.useState('');
    const [brand, setBrand] = React.useState('');
    const [faultKey, setFaultKey] = React.useState('');
    const [note, setNote] = React.useState('');
    const [pickup, setPickup] = React.useState<'home' | 'center' | 'office'>('home');
    const [area, setArea] = React.useState('');
    const [name, setName] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [error, setError] = React.useState('');
    const [created, setCreated] = React.useState<Request | null>(null);

    const device = DEVICES.find((item) => item.key === deviceKey);
    const fault = device?.faults.find((item) => item.key === faultKey);
    const fee = PICKUP.find((item) => item.key === pickup)?.fee ?? 0;

    const estimateLow = (fault?.min ?? 0) + fee;
    const estimateHigh = (fault?.max ?? 0) + fee;

    const steps = [l('الجهاز', 'Device'), l('العطل', 'Fault'), l('الاستلام', 'Collection')];

    function next() {
        setError('');
        if (step === 0) {
            if (!deviceKey) return setError(t(l('اختار نوع الجهاز الأول.', 'Choose the device type first.')));
            setStep(1);
            return;
        }
        if (step === 1) {
            if (!brand.trim()) return setError(t(l('اكتب الماركة والموديل.', 'Enter the brand and model.')));
            if (!faultKey) return setError(t(l('اختار العطل من القائمة.', 'Choose the fault from the list.')));
            setStep(2);
            return;
        }
        if (!name.trim()) return setError(t(l('اكتب اسمك.', 'Enter your name.')));
        if (!/^01[0-9]{9}$/.test(phone.replace(/\s/g, ''))) return setError(t(l('رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.', 'The mobile number must be 11 digits starting with 01.')));
        if (!area) return setError(t(l('اختار الحي.', 'Choose your district.')));

        const request: Request = {
            code: `GZ-${4825 + requests.length}`,
            deviceKey,
            brand: brand.trim(),
            faultKey,
            note: { ar: note.trim(), en: note.trim() },
            customer: { ar: name.trim(), en: name.trim() },
            phone,
            area: { ar: area, en: area },
            pickup,
            estimate: [estimateLow, estimateHigh],
            stage: 0,
            createdAt: l('الآن', 'Just now'),
            technician: l('ورشة النور', 'Al Nour workshop'),
            rating: 4.8,
            jobs: 212,
            warrantyUntil: l('15 مارس 2027', '15 March 2027'),
            mine: true,
        };
        add(request);
        setCreated(request);
    }

    if (created) {
        return (
            <div className="gz-wrap">
                <Section label={l('تم الطلب', 'Request created')} title={l('وصلنا طلبك، وهنكلمك على نفس الرقم.', 'We have your request and will call the same number.')}>
                    <div className="gz-success">
                        <div className="gz-row">
                            <div>
                                <p className="gz-eyebrow">{t(l('رقم الطلب', 'Request code'))}</p>
                                <p className="gz-code">{created.code}</p>
                            </div>
                            <span className="gz-chip is-solid">{t(l('تم الاستلام', 'Received'))}</span>
                        </div>
                        <table className="gz-table">
                            <tbody>
                                <tr><td>{t(l('الجهاز', 'Device'))}</td><td>{t(DEVICE_NAMES[created.deviceKey])} · {created.brand}</td></tr>
                                <tr><td>{t(l('العطل', 'Fault'))}</td><td>{t(FAULT_NAMES[created.faultKey])}</td></tr>
                                <tr><td>{t(l('التقدير المبدئي', 'Estimate'))}</td><td className="is-num"><bdi>{`${created.estimate[0].toLocaleString('en-US')} – ${created.estimate[1].toLocaleString('en-US')}`}</bdi> {t(l('جنيه', 'EGP'))}</td></tr>
                                <tr><td>{t(l('الفني', 'Technician'))}</td><td>{t(created.technician)} · 4.8</td></tr>
                                <tr><td>{t(l('الضمان بعد التسليم', 'Warranty after handover'))}</td><td>{t(l('3 شهور', '3 months'))}</td></tr>
                            </tbody>
                        </table>
                        <p className="gz-small">{t(l('التقدير بيتأكد بعد الفحص، ومش هيتعمل أي إصلاح قبل موافقتك. الطلب ده تجريبي ومحفوظ في الصفحة بس.', 'The estimate is confirmed after inspection, and no work starts before you approve it. This request is a demo and only lives in this page.'))}</p>
                        <div className="gz-actions">
                            <BtnLink to="/track">{t(l('افتح صفحة التتبع', 'Open the tracking page'))}</BtnLink>
                            <BtnLink to="/dashboard" variant="ghost">{t(l('شوفه في لوحة الفني', 'See it in the technician dashboard'))}</BtnLink>
                        </div>
                    </div>
                    <p className="gz-small">{t(l('تقدر تحرّك حالة الطلب من لوحة الفني وتشوفها بتتحدث في صفحة التتبع.', 'You can move the request through its stages in the technician dashboard and watch the tracking page update.'))}</p>
                </Section>
            </div>
        );
    }

    return (
        <div className="gz-wrap">
            <Section label={l('صيانة', 'Repair')} title={l('اطلب صيانة في دقيقة.', 'Request a repair in a minute.')} intro={l('3 خطوات بس، وتقدير سعر على طول. مفيش دفع على الموقع في النسخة التجريبية.', 'Three steps, with a price estimate straight away. Nothing is charged on the demo site.')}>
                <div className="gz-stepper" aria-hidden="true">
                    {steps.map((item, index) => <span key={item.en} className={`gz-stepdot${index <= step ? ' is-on' : ''}`} />)}
                </div>
                <p className="gz-steplabel">{`${t(l('خطوة', 'Step'))} ${step + 1} / 3 · ${t(steps[step])}`}</p>

                <div className="gz-form">
                    {step === 0 ? (
                        <div className="gz-field">
                            <span className="gz-label">{t(l('نوع الجهاز', 'Device type'))}</span>
                            <div className="gz-choices">
                                {DEVICES.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        className="gz-choice"
                                        aria-pressed={deviceKey === item.key}
                                        onClick={() => { setDeviceKey(item.key); setFaultKey(''); }}
                                    >
                                        <Glyph kind={item.glyph} size={18} />
                                        {t(DEVICE_NAMES[item.key])}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : null}

                    {step === 1 ? (
                        <>
                            <Field label={l('الماركة والموديل', 'Brand and model')}>
                                <input className="gz-input" value={brand} onChange={(event) => setBrand(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') next(); }} placeholder={t(l('مثال: iPhone 13 أو Lenovo IdeaPad', 'For example iPhone 13 or Lenovo IdeaPad'))} />
                            </Field>
                            <div className="gz-field">
                                <span className="gz-label">{t(l('إيه المشكلة؟', 'What is wrong?'))}</span>
                                <div className="gz-choices">
                                    {(device?.faults ?? []).map((item) => (
                                        <button
                                            key={item.key}
                                            type="button"
                                            className="gz-choice"
                                            aria-pressed={faultKey === item.key}
                                            onClick={() => setFaultKey(item.key)}
                                        >
                                            {t(FAULT_NAMES[item.key])}
                                            <span className="gz-small">{`${item.min.toLocaleString('en-US')}–${item.max.toLocaleString('en-US')}`}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <Field label={l('تفاصيل زيادة (اختياري)', 'Anything else (optional)')}>
                                <textarea className="gz-textarea" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t(l('مثال: الشاشة مكسورة من فوق واللمس شغال في النص بس.', 'For example: the screen is cracked at the top and touch only works in the middle.'))} />
                            </Field>
                            {fault ? (
                                <div className="gz-note">
                                    {t(l('التقدير المبدئي', 'Rough estimate'))}: <b><bdi>{`${estimateLow.toLocaleString('en-US')} – ${estimateHigh.toLocaleString('en-US')}`}</bdi> {t(l('جنيه', 'EGP'))}</b> · {t(l('يتأكد بعد الفحص المجاني', 'confirmed after the free inspection'))}
                                </div>
                            ) : null}
                        </>
                    ) : null}

                    {step === 2 ? (
                        <>
                            <div className="gz-field">
                                <span className="gz-label">{t(l('طريقة الاستلام', 'How we collect it'))}</span>
                                <div className="gz-choices">
                                    {PICKUP.map((item) => (
                                        <button
                                            key={item.key}
                                            type="button"
                                            className="gz-choice"
                                            aria-pressed={pickup === item.key}
                                            onClick={() => setPickup(item.key)}
                                        >
                                            {t(item.name)}
                                            <span className="gz-small">{item.fee === 0 ? t(l('مجانًا', 'Free')) : `${item.fee} ${t(l('ج', 'EGP'))}`}</span>
                                        </button>
                                    ))}
                                </div>
                                <p className="gz-hint">{t(PICKUP.find((item) => item.key === pickup)?.detail ?? l('', ''))}</p>
                            </div>
                            <div className="gz-field">
                                <span className="gz-label">{t(l('الحي', 'District'))}</span>
                                <div className="gz-choices">
                                    {AREAS.map((item) => (
                                        <button key={item.en} type="button" className="gz-choice" aria-pressed={area === item[lang]} onClick={() => setArea(item[lang])}>
                                            {t(item)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <Field label={l('الاسم', 'Name')}>
                                <input className="gz-input" value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') next(); }} placeholder={t(l('الاسم بالكامل', 'Full name'))} />
                            </Field>
                            <Field label={l('رقم الموبايل', 'Mobile number')}>
                                <input className="gz-input" dir="ltr" inputMode="numeric" value={phone} onChange={(event) => setPhone(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') next(); }} placeholder="01xxxxxxxxx" />
                            </Field>
                            <div className="gz-note">
                                {t(l('التقدير المبدئي', 'Rough estimate'))}: <b><bdi>{`${estimateLow.toLocaleString('en-US')} – ${estimateHigh.toLocaleString('en-US')}`}</bdi> {t(l('جنيه', 'EGP'))}</b>
                                {fee > 0 ? ` · ${t(l('شامل', 'including'))} ${fee} ${t(l('جنيه استلام', 'EGP collection'))}` : ''}
                            </div>
                        </>
                    ) : null}

                    {error ? <p className="gz-error">{error}</p> : null}

                    <div className="gz-formfoot">
                        <div className="gz-actions">
                            {step > 0 ? <Btn variant="ghost" onClick={() => { setError(''); setStep(step - 1); }}>{t(l('رجوع', 'Back'))}</Btn> : null}
                            <Btn onClick={next}>{step === 2 ? t(l('أكد الطلب', 'Confirm the request')) : t(l('التالي', 'Next'))}</Btn>
                        </div>
                        <p className="gz-hint">{t(l('مفيش دفع هنا، والطلب تجريبي.', 'No payment here, and the request is a demo.'))}</p>
                    </div>
                </div>

                <div className="gz-grid is-3">
                    <div className="gz-card">
                        <p className="gz-kicker"><IconCheck size={15} /> {t(l('فحص مكتوب', 'Written inspection'))}</p>
                        <p className="gz-small">{t(l('بتشوف نتيجة الفحص والسعر النهائي قبل أي شغل.', 'You see the inspection result and the final price before any work.'))}</p>
                    </div>
                    <div className="gz-card">
                        <p className="gz-kicker"><IconShield size={15} /> {t(l('ضمان 3 شهور', '3-month warranty'))}</p>
                        <p className="gz-small">{t(l('على الإصلاح والقطعة، مكتوب في الطلب.', 'On the work and the part, written on the request.'))}</p>
                    </div>
                    <div className="gz-card">
                        <p className="gz-kicker"><IconClock size={15} /> {t(l('تتبع الحالة', 'Status tracking'))}</p>
                        <p className="gz-small">{t(l('استلام، فحص، إصلاح، جاهز — كل خطوة بوقتها.', 'Received, inspected, repaired, ready — each step with its time.'))}</p>
                    </div>
                </div>
            </Section>
        </div>
    );
}
