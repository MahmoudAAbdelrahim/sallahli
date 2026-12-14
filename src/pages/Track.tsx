import React from 'react';
import { l, STAGES, useSite, useStore, type Stage } from '../site';
import { DEVICE_NAMES, FAULT_NAMES } from '../data';
import { Btn, Section, Stars } from '../ui';
import { AfterArt, BeforeArt, IconBadge, IconChat, IconClock, IconCamera, IconShield } from '../art';

const TIMES = [
    l('اليوم 9:40 ص', 'Today, 9:40 am'),
    l('اليوم 11:15 ص', 'Today, 11:15 am'),
    l('اليوم 2:05 م', 'Today, 2:05 pm'),
    l('بكرة 12:00 م', 'Tomorrow, 12:00 pm'),
];

const QUESTIONS = [
    {
        ask: l('الشاشة أصلية ولا تجميع؟', 'Is the screen original or a copy?'),
        answer: l('الأصلية متوفرة وسعرها جوه التقدير. التجميع أرخص بحوالي 400 جنيه، وضمانه سنة واحدة بدل 3 شهور.', 'The original is in stock at the estimate price. A copy is about 400 EGP cheaper, with a one-year warranty instead of three months.'),
    },
    {
        ask: l('هيخلص امتى؟', 'When will it be ready?'),
        answer: l('الإصلاح بياخد يوم عمل بعد موافقتك على السعر، وبنبعتلك رسالة أول ما يبقى جاهز.', 'The repair takes one working day after you approve the price, and we message you as soon as it is ready.'),
    },
    {
        ask: l('أقدر أستلم من المركز؟', 'Can I collect it from the centre?'),
        answer: l('أيوه، مركز شارع الجمهورية فاتح من 10 الصبح لـ8 بالليل، ما عدا الجمعة.', 'Yes. The Gomhouriya Street centre is open 10 am to 8 pm, closed on Friday.'),
    },
];

export function Track() {
    const { t, lang } = useSite();
    const { requests, current, select, setStage } = useStore();
    const [code, setCode] = React.useState(current.code);
    const [lookupError, setLookupError] = React.useState('');
    const [rating, setRating] = React.useState(0);
    const [rated, setRated] = React.useState(false);
    const [question, setQuestion] = React.useState('');
    const [thread, setThread] = React.useState<{ ask: string; answer: string }[]>([]);

    React.useEffect(() => {
        setCode(current.code);
        setRating(0);
        setRated(false);
        setThread([]);
    }, [current.code]);

    function lookUp() {
        const found = requests.find((item) => item.code.toUpperCase() === code.trim().toUpperCase());
        if (!found) {
            setLookupError(t(l('مفيش طلب بالرقم ده. جرّب GZ-4821 أو GZ-4822.', 'No request with that code. Try GZ-4821 or GZ-4822.')));
            return;
        }
        setLookupError('');
        select(found.code);
    }

    function ask(text: string) {
        const preset = QUESTIONS.find((item) => item[lang] === text || item.ask.en === text || item.ask.ar === text);
        const answer = preset
            ? preset.answer
            : l('الفني بيرد عادة في خلال 12 دقيقة. ده عرض تجريبي، فمفيش رسالة بتتبعت فعلًا.', 'The technician usually replies within 12 minutes. This is a demo, so no message is actually sent.');
        setThread([...thread, { ask: text, answer: answer[lang] }]);
        setQuestion('');
    }

    const stage = current.stage;

    return (
        <div className="gz-wrap">
            <Section label={l('تتبع', 'Track')} title={l('كل خطوة في الطلب، بوقتها.', 'Every step of the request, with its time.')} intro={l('اكتب رقم الطلب أو افتح آخر طلب. الحالة بتتحدث من لوحة الفني في نفس اللحظة.', 'Enter the request code or open your latest request. The status updates from the technician dashboard at the same moment.')}>
                <div className="gz-row">
                    <div className="gz-actions">
                        <input
                            className="gz-input"
                            dir="ltr"
                            value={code}
                            onChange={(event) => setCode(event.target.value)}
                            onKeyDown={(event) => { if (event.key === 'Enter') lookUp(); }}
                            aria-label={t(l('رقم الطلب', 'Request code'))}
                            style={{ width: '170px' }}
                        />
                        <Btn onClick={lookUp} variant="ghost">{t(l('اعرض الطلب', 'Show the request'))}</Btn>
                    </div>
                    <p className="gz-small">{t(l('طلبات تجريبية: GZ-4821 · GZ-4822 · GZ-4823 · GZ-4824', 'Demo requests: GZ-4821 · GZ-4822 · GZ-4823 · GZ-4824'))}</p>
                </div>
                {lookupError ? <p className="gz-error">{lookupError}</p> : null}

                <div className="gz-two">
                    <div className="gz-card">
                        <div className="gz-row">
                            <div>
                                <p className="gz-eyebrow">{t(l('رقم الطلب', 'Request code'))}</p>
                                <p className="gz-code">{current.code}</p>
                            </div>
                            <span className={`gz-status${stage === 3 ? ' is-ready' : ' is-now'}`}>{t(STAGES[stage])}</span>
                        </div>
                        <table className="gz-table">
                            <tbody>
                                <tr><td>{t(l('الجهاز', 'Device'))}</td><td>{t(DEVICE_NAMES[current.deviceKey])} · {current.brand}</td></tr>
                                <tr><td>{t(l('العطل', 'Fault'))}</td><td>{t(FAULT_NAMES[current.faultKey])}</td></tr>
                                <tr><td>{t(l('الفني', 'Technician'))}</td><td>{t(current.technician)} · {current.rating} <IconBadge size={13} /></td></tr>
                                <tr><td>{t(l('الحي', 'District'))}</td><td>{t(current.area)}</td></tr>
                                <tr><td>{t(l('التقدير', 'Estimate'))}</td><td className="is-num"><bdi dir="ltr">{`${current.estimate[0].toLocaleString('en-US')} – ${current.estimate[1].toLocaleString('en-US')}`}</bdi> {t(l('جنيه', 'EGP'))}</td></tr>
                            </tbody>
                        </table>
                        <div className="gz-divider" />
                        <div className="gz-timeline">
                            {STAGES.map((stageName, index) => (
                                <div key={stageName.en} className={`gz-tl${index < stage ? ' is-done' : index === stage ? ' is-now' : ' is-todo'}`}>
                                    <div className="gz-tl-marker">
                                        <span className="gz-tl-dot" />
                                        {index < STAGES.length - 1 ? <span className="gz-tl-bar" /> : null}
                                    </div>
                                    <div>
                                        <div className="gz-tl-title">{t(stageName)}</div>
                                        <div className="gz-tl-meta">
                                            {index === 0 ? t(current.createdAt) : index <= stage ? t(TIMES[index]) : t(l('لسه', 'Not yet'))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="gz-actions">
                            <Btn
                                small
                                variant="ghost"
                                disabled={stage === 3}
                                onClick={() => setStage(current.code, Math.min(3, stage + 1) as Stage)}
                            >
                                {stage === 3 ? t(l('الطلب خلص', 'The request is complete')) : t(l('قدّم الحالة (عرض تجريبي)', 'Move it forward (demo)'))}
                            </Btn>
                            <p className="gz-hint">{t(l('في الحقيقة الفني هو اللي بيغيّر الحالة من لوحته.', 'In real use the technician changes the status from the dashboard.'))}</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div className="gz-card">
                            <p className="gz-kicker"><IconShield size={15} /> {t(l('الضمان', 'Warranty'))}</p>
                            <p className="gz-body">{t(l('3 شهور على الإصلاح والقطعة.', '3 months on the work and the part.'))}</p>
                            <p className="gz-small">
                                {stage === 3
                                    ? <>{t(l('الضمان بيبدأ من يوم التسليم. لو استلمت النهاردة، بيخلص', 'The warranty starts on the handover day. If you collect today, it ends'))} <b>{t(current.warrantyUntil)}</b>.</>
                                    : t(l('الضمان بيبدأ من يوم التسليم، وهتوصلك رسالة بالتاريخ أول ما الجهاز يبقى جاهز.', 'The warranty starts on the handover day, and you get a message with the date as soon as the device is ready.'))}
                            </p>
                            <p className="gz-small">{t(l('وهيوصلك تذكير قبل نهاية الضمان بأسبوع، مع فحص مجاني.', 'A reminder arrives a week before it ends, with a free check-up.'))}</p>
                        </div>
                        <div className="gz-card">
                            <p className="gz-kicker"><IconCamera size={15} /> {t(l('الصور', 'The photos'))}</p>
                            <div className="gz-ba">
                                <figure><BeforeArt /><figcaption>{t(l('قبل الإصلاح', 'Before repair'))}</figcaption></figure>
                                <figure><AfterArt /><figcaption>{t(l('بعد الإصلاح', 'After repair'))}</figcaption></figure>
                            </div>
                            <p className="gz-small">{t(l('الصور دي رسم توضيحي للعرض، مش صورة جهاز حقيقي.', 'These are drawn illustrations for the demo, not a real device photo.'))}</p>
                        </div>
                    </div>
                </div>
            </Section>

            <Section num="01" label={l('الدعم الفني', 'Technical support')} title={l('سؤال سريع للفني، مجانًا.', 'A quick question to the technician, free.')}>
                <div className="gz-two">
                    <div className="gz-card">
                        <div className="gz-choices">
                            {QUESTIONS.map((item) => (
                                <button key={item.ask.en} type="button" className="gz-choice" onClick={() => ask(item[lang])}>
                                    <IconChat size={15} />{t(item.ask)}
                                </button>
                            ))}
                        </div>
                        <div className="gz-actions">
                            <input
                                className="gz-input"
                                value={question}
                                onChange={(event) => setQuestion(event.target.value)}
                                onKeyDown={(event) => { if (event.key === 'Enter' && question.trim()) ask(question.trim()); }}
                                placeholder={t(l('اكتب سؤالك للفني', 'Type your question'))}
                                aria-label={t(l('سؤالك', 'Your question'))}
                            />
                            <Btn variant="ghost" disabled={!question.trim()} onClick={() => ask(question.trim())}>{t(l('ابعت', 'Send'))}</Btn>
                        </div>
                        {thread.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {thread.map((item, index) => (
                                    <div key={`${index}-${item.ask}`} className="gz-note">
                                        <p className="gz-label">{t(l('سؤالك', 'You'))}</p>
                                        <p className="gz-body">{item.ask}</p>
                                        <p className="gz-label" style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <img className="gz-avatar" src="/img/tech-1.jpg" alt="" width={44} height={44} loading="lazy" />
                                            {t(current.technician)}
                                        </p>
                                        <p className="gz-body">{item.answer}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="gz-hint">{t(l('السؤال المجاني متاح قبل الطلب وبعده.', 'The free question is open before and after the request.'))}</p>
                        )}
                    </div>

                    <div className="gz-card">
                        <p className="gz-kicker"><IconClock size={15} /> {t(l('التقييم', 'Rating'))}</p>
                        <p className="gz-body">{t(l('بعد التسليم، قيّم الفني. التقييم بيأثر على ترتيبه في نتائج الصيانة.', 'After handover, rate the technician. The rating moves them in the repair results.'))}</p>
                        <Stars value={rating} onChange={rated ? undefined : (value) => setRating(value)} />
                        {rated ? (
                            <p className="gz-starnote">{t(l('شكرًا، التقييم اتسجل (تجريبي).', 'Thank you, the rating is recorded (demo).'))}</p>
                        ) : (
                            <Btn small disabled={rating === 0} onClick={() => setRated(true)}>{t(l('سجّل التقييم', 'Save the rating'))}</Btn>
                        )}
                        <div className="gz-divider" />
                        <p className="gz-small">{t(l('التقييمات على الموقع تجريبية، ومفيش تقييم حقيقي بيتنشر من هنا.', 'Ratings on this site are demo data; no real review is published from here.'))}</p>
                    </div>
                </div>
            </Section>
        </div>
    );
}
