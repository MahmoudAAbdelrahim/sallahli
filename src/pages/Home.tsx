import React from 'react';
import { Link } from '@instinct/files';
import { l, useSite } from '../site';
import { AfterArt, BeforeArt, IconBadge, IconCamera, IconCart, IconChat, IconMap, IconShield, IconTruck, IconWrench } from '../art';
import { BtnLink, Section, TextLink } from '../ui';
import { ListingCard } from './Market';
import { PlanCards } from './Pricing';

export function Home() {
    const { t } = useSite();

    const pillars = [
        {
            icon: <IconWrench size={24} />,
            title: l('الصيانة', 'Repair'),
            body: l('تصف العطل، نحدد السعر، فني موثّق يستلم ويصلّح، وتتابع الحالة خطوة بخطوة.', 'Describe the fault, agree the price, a verified technician collects and repairs it, and you follow each step.'),
            tag: l('القلب بتاع المنصة', 'The heart of the platform'),
        },
        {
            icon: <IconCart size={24} />,
            title: l('السوق', 'Marketplace'),
            body: l('أجهزة وقطع غيار من ورش ومستخدمين في أسيوط، بأسعار مكتوبة وحالة واضحة للجهاز.', 'Devices and parts from workshops and people in Assiut, with the price and condition written down.'),
            tag: l('قطع غيار مضمونة', 'Parts you can trust'),
        },
        {
            icon: <IconChat size={24} />,
            title: l('الدعم الفني', 'Technical support'),
            body: l('سؤال سريع مجاني للفني قبل الطلب وبعده، من غير ما تتحرك من مكانك.', 'A free quick question to the technician before and after the request, without leaving your place.'),
            tag: l('ميزة جوه الصيانة', 'Built into repair'),
        },
    ];

    const steps = [
        { title: l('اوصف العطل', 'Describe the fault'), body: l('نوع الجهاز والعطل في دقيقة، وتشوف تقدير السعر على طول.', 'Device and fault in a minute, and you see a price estimate straight away.') },
        { title: l('نستلم من البيت', 'We collect it'), body: l('مندوب يمر عليك، أو تسلّم في أقرب مركز على الخريطة.', 'A courier comes to you, or you drop it at the nearest centre on the map.') },
        { title: l('فحص وسعر مكتوب', 'Inspection and a written price'), body: l('تشوف الفحص والسعر النهائي وتوافق قبل أي إصلاح.', 'You see the inspection and the final price and approve before any work.') },
        { title: l('استلام بضمان', 'Back with a warranty'), body: l('صور قبل وبعد، ضمان 3 شهور، وتقييم للفني بعد التسليم.', 'Before-and-after photos, a 3-month warranty, and a rating for the technician.') },
    ];

    const differ = [
        { icon: <IconShield size={18} />, title: l('ضمان مكتوب', 'A written warranty'), body: l('3 شهور على الإصلاح والقطعة، بتذكير قبل ما يخلص.', '3 months on the work and the part, with a reminder before it ends.') },
        { icon: <IconCamera size={18} />, title: l('صور قبل وبعد', 'Before and after'), body: l('صور الجهاز قبل الفك وبعد التركيب، محفوظة في الطلب.', 'Photos before opening it and after closing it, kept with the request.') },
        { icon: <IconTruck size={18} />, title: l('استلام من البيت', 'Pickup from home'), body: l('من البيت أو الشغل، في نفس اليوم داخل أسيوط.', 'From home or work, the same day inside Assiut.') },
        { icon: <IconMap size={18} />, title: l('أقرب مركز', 'Nearest centre'), body: l('خريطة المراكز الموثقة، ومواعيد العمل والتقييم.', 'A map of verified centres with opening hours and ratings.') },
    ];

    const featured = ['L1', 'L3', 'L4', 'L6'];

    return (
        <div className="gz-wrap">
            <section className="gz-hero">
                <div className="gz-hero-copy">
                    <p className="gz-eyebrow">{t(l('أسيوط · النسخة الأولى', 'Assiut · First release'))}</p>
                    <h1 className="gz-h1">{t(l('جهازك بايظ؟ ابعته من البيت واستلمه شغّال بضمان.', 'Broken device? We collect it from home and return it working, with a warranty.'))}</h1>
                    <p className="gz-lead">{t(l('فني موثّق يستلم الجهاز من باب البيت، فحص وسعر قبل ما نلمسه، ضمان 3 شهور، وصور قبل وبعد. تتابع كل خطوة من الموبايل.', 'A verified technician collects it from your door, inspects it and agrees a price before any work, with a 3-month warranty and before-and-after photos. You follow every step from your phone.'))}</p>
                    <div className="gz-actions">
                        <BtnLink to="/repair">{t(l('اطلب صيانة', 'Request a repair'))}</BtnLink>
                        <BtnLink to="/track" variant="ghost">{t(l('تتبّع طلب', 'Track a request'))}</BtnLink>
                    </div>
                    <div className="gz-trust">
                        <span><b>24</b> {t(l('فني موثّق في أسيوط', 'verified technicians in Assiut'))}</span>
                        <span><b>487</b> {t(l('إصلاح اتسلّم', 'repairs delivered'))}</span>
                        <span><b>12</b> {t(l('دقيقة متوسط الرد', 'minutes average reply'))}</span>
                        <span className="gz-small">{t(l('أرقام تجريبية', 'Demo figures'))}</span>
                    </div>
                </div>

                <div className="gz-hero-art">
                    <div className="gz-device-wrap">
                    <div className="gz-device">
                        <div className="gz-device-notch" />
                        <div className="gz-device-top">
                            <span className="gz-chip is-solid">{t(l('جاري الإصلاح', 'Being repaired'))}</span>
                            <span className="gz-device-code">GZ-4821</span>
                        </div>
                        <div>
                            <div className="gz-device-name">iPhone 13</div>
                            <div className="gz-device-sub">{t(l('شاشة مكسورة · ورشة النور', 'Broken screen · Al Nour workshop'))}</div>
                        </div>
                        <div className="gz-mini-track">
                            {[l('تم الاستلام', 'Received'), l('تحت الفحص', 'Under inspection')].map((stage) => (
                                <div key={stage.en} className="gz-mini-row is-done"><span className="gz-mini-dot" />{t(stage)}</div>
                            ))}
                            <div className="gz-mini-row is-now"><span className="gz-mini-dot" />{t(l('جاري الإصلاح', 'Being repaired'))}</div>
                            <div className="gz-mini-row"><span className="gz-mini-dot" />{t(l('جاهز للاستلام', 'Ready for pickup'))}</div>
                        </div>
                        <div className="gz-ba">
                            <figure><BeforeArt /><figcaption>{t(l('قبل', 'Before'))}</figcaption></figure>
                            <figure><AfterArt /><figcaption>{t(l('بعد', 'After'))}</figcaption></figure>
                        </div>
                        <div className="gz-warranty"><IconShield size={15} />{t(l('ضمان 3 شهور · ينتهي 15 مارس 2027', '3-month warranty · ends 15 March 2027'))}</div>
                    </div>
                    </div>
                </div>
            </section>

            <Section num="01" label={l('المنصة', 'The platform')} title={l('3 حاجات في مكان واحد، والصيانة هي القلب.', 'Three things in one place, and repair is the heart.')} intro={l('السوق والدعم موجودين، لكن البداية بالصيانة: وجع حقيقي وحد بيدفع عليه فلوس على طول.', 'The market and support are there, but we start with repair: real pain that people already pay to solve.')}>
                <div className="gz-pillars">
                    {pillars.map((pillar) => (
                        <article key={pillar.title.en} className="gz-pillar">
                            <span className="gz-pillar-icon">{pillar.icon}</span>
                            <h3>{t(pillar.title)}</h3>
                            <p>{t(pillar.body)}</p>
                            <span className="gz-pillar-tag">{t(pillar.tag)}</span>
                        </article>
                    ))}
                </div>
            </Section>

            <Section num="02" label={l('إزاي بتشتغل', 'How it works')} title={l('أربع خطوات من العطل للتسليم.', 'Four steps from fault to handover.')}>
                <div className="gz-steps">
                    {steps.map((step, index) => (
                        <div key={step.title.en} className="gz-step">
                            <span className="gz-step-num">{`0${index + 1}`}</span>
                            <div>
                                <h4>{t(step.title)}</h4>
                                <p>{t(step.body)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </Section>

            <div className="gz-band gz-bleed">
                <div className="gz-shead">
                    <p className="gz-eyebrow">{t(l('اللي بيفرق', 'What is different'))}</p>
                    <h2 className="gz-h2">{t(l('اللي بيخليك تسيب الفني بتاع الشارع.', 'The reason to leave the street repairman.') )}</h2>
                </div>
                <div className="gz-band-grid">
                    {differ.map((item) => (
                        <div key={item.title.en} className="gz-band-item">
                            <h4>{item.icon}{t(item.title)}</h4>
                            <p>{t(item.body)}</p>
                        </div>
                    ))}
                </div>
                <div className="gz-actions">
                    <BtnLink to="/repair">{t(l('ابدأ طلب صيانة', 'Start a repair request'))}</BtnLink>
                    <BtnLink to="/pricing" variant="ghost">{t(l('شوف الأسعار', 'See the pricing'))}</BtnLink>
                </div>
            </div>

            <Section num="03" label={l('السوق', 'Marketplace')} title={l('أجهزة وقطع غيار من ورش أسيوط.', 'Devices and parts from Assiut workshops.')} intro={l('كل إعلان بيقول حالة الجهاز والسعر، والورش الموثقة معلمة بشارة.', 'Every listing states the condition and the price, and verified workshops carry a badge.')}>
                <div className="gz-grid is-4">
                    {featured.map((id) => <ListingCard key={id} id={id} />)}
                </div>
                <TextLink to="/market">{t(l('كل الإعلانات', 'All listings'))}</TextLink>
            </Section>

            <Section num="04" label={l('للفنيين', 'For technicians')} title={l('عندك ورشة أو بتصلّح من البيت؟', 'Run a workshop or repair from home?')} intro={l('نظام واحد للطلبات والمخزون والفواتير، وطلبات بتوصلك من ناس في أسيوط، وشارة توثيق بعد اختبار مختصر.', 'One system for requests, stock and invoices, requests from people across Assiut, and a verified badge after a short test.')}>
                <div className="gz-card is-panel">
                    <div className="gz-row">
                        <div>
                            <p className="gz-kicker"><IconBadge size={16} /> {t(l('اشتراك شهري 350 جنيه', '350 EGP a month'))}</p>
                            <p className="gz-body">{t(l('بدون عمولة على أول 5 طلبات، وتقدر تلغي في أي وقت.', 'No commission on the first 5 requests, and you can cancel any time.'))}</p>
                        </div>
                        <div className="gz-actions">
                            <BtnLink to="/technicians" small>{t(l('سجّل كفني', 'Register as a technician'))}</BtnLink>
                            <BtnLink to="/dashboard" variant="ghost" small>{t(l('لوحة الفني', 'Technician dashboard'))}</BtnLink>
                        </div>
                    </div>
                </div>
            </Section>

            <Section num="05" label={l('الفلوس', 'The money')} title={l('من أين تأتي الفلوس.', 'Where the money comes from.')} intro={l('مقترح للنسخة الأولى، مش أسعار نهائية. الطلب والتتبع مجانيين على العميل دايمًا.', 'A proposal for the first release, not final prices. Requests and tracking stay free for the customer.')}>
                <PlanCards />
                <TextLink to="/pricing">{t(l('تفاصيل الاشتراكات والعمولة', 'Subscription and commission details'))}</TextLink>
            </Section>

            <footer className="gz-foot">
                <div className="gz-row">
                    <div>
                        <p className="gz-kicker">صلّحلي · Sallahli</p>
                        <p className="gz-small">{t(l('موقع تجريبي للنسخة الأولى في أسيوط. الإعلانات والأرقام والتقييمات تجريبية، ومفيش مدفوعات حقيقية.', 'A demo site for the first release in Assiut. Listings, figures and ratings are demo data, and no real payments happen here.'))}</p>
                    </div>
                </div>
                <div className="gz-foot-links">
                    <Link to="/repair">{t(l('اطلب صيانة', 'Request a repair'))}</Link>
                    <Link to="/track">{t(l('تتبع طلب', 'Track a request'))}</Link>
                    <Link to="/market">{t(l('السوق', 'Marketplace'))}</Link>
                    <Link to="/technicians">{t(l('للفنيين', 'For technicians'))}</Link>
                    <Link to="/dashboard">{t(l('لوحة الفني', 'Technician dashboard'))}</Link>
                    <Link to="/pricing">{t(l('الأسعار', 'Pricing'))}</Link>
                </div>
            </footer>
        </div>
    );
}
