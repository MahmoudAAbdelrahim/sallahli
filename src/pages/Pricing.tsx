import React from 'react';
import { l, useSite } from '../site';
import { Link } from '@instinct/files';
import { DEVICES, DEVICE_NAMES, FAULT_NAMES, PLANS } from '../data';
import { BtnLink, Section } from '../ui';
import { IconCheck } from '../art';

const GUIDE_MAX = Math.max(...DEVICES.flatMap((device) => device.faults.map((fault) => fault.max)));

export function PriceGuide() {
    const { t } = useSite();
    return (
        <div className="gz-pg">
            {DEVICES.map((device) => (
                <div key={device.key} className="gz-pg-card">
                    <div className="gz-pg-head">
                        <p className="gz-h3">{t(DEVICE_NAMES[device.key])}</p>
                        <span className="gz-chip">{device.faults.length} {t(l('أعطال', 'faults'))}</span>
                    </div>
                    {device.faults.map((fault) => (
                        <div key={fault.key} className="gz-pg-row">
                            <span className="gz-pg-name">
                                {t(FAULT_NAMES[fault.key])}
                                <small>
                                    <span className="gz-pg-bar" style={{ display: 'block', maxWidth: '120px', marginTop: '6px' }}>
                                        <span style={{ width: `${Math.round((fault.max / GUIDE_MAX) * 100)}%` }} />
                                    </span>
                                </small>
                            </span>
                            <span className="gz-pg-price">{fault.min.toLocaleString('en-US')}–{fault.max.toLocaleString('en-US')} <small>{t(l('ج', 'EGP'))}</small></span>
                            <Link className="gz-pg-pill" to="/repair">{t(l('اطلب', 'Order'))}</Link>
                        </div>
                    ))}
                </div>
            ))}
            <p className="gz-pg-note">{t(l('المدى مبني على أسعار قطع الغيار في أسيوط، والسعر النهائي بيتأكد بعد الفحص وقبل أي شغل. الأرقام تجريبية للعرض.', 'The range is built on parts prices in Assiut; the final price is confirmed after inspection and before any work. The numbers are demo figures.'))}</p>
        </div>
    );
}

export function PlanCards() {
    const { t } = useSite();
    return (
        <div className="gz-plans">
            {PLANS.map((plan) => (
                <div key={plan.key} className={`gz-plan${plan.lead ? ' is-lead' : ''}`}>
                    <div>
                        <p className="gz-eyebrow">{t(plan.name)}</p>
                        <p className="gz-plan-price">{plan.price}<small>{t(l('جنيه', 'EGP'))}</small></p>
                        <p className="gz-small">{t(plan.unit)}</p>
                    </div>
                    <ul>
                        {plan.items.map((item) => (
                            <li key={item.en}><IconCheck size={14} />{t(item)}</li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

export function Pricing() {
    const { t } = useSite();
    return (
        <div className="gz-wrap">
            <Section label={l('دليل الأسعار', 'Price guide')} title={l('أسعار الصيانة الشائعة، قبل ما تطلب.', 'Common repair prices, before you order.')} intro={l('مدى سعر تقديري لكل عطل في أسيوط، والسعر النهائي بيتأكد بعد الفحص. اختار العطل وروح لصفحة الطلب.', 'An estimated range for each fault in Assiut, with the final price confirmed after inspection. Pick a fault and go to the request page.')}>
                <PriceGuide />
            </Section>

            <Section label={l('الأسعار', 'Pricing')} title={l('العميل بيدفع على الإصلاح بس.', 'The customer only pays for the repair.')} intro={l('الطلب والتتبع والتقييم مجانيين. الفلوس بتيجي من الفنيين والمحلات اللي بتستفيد من الطلبات. الأرقام هنا مقترح للنسخة الأولى.', 'Requests, tracking and ratings are free. The money comes from the technicians and shops that gain the requests. The numbers here are a proposal for the first release.')}>
                <PlanCards />
            </Section>

            <Section num="01" label={l('لي كل ده', 'Why this shape')} title={l('عمولة على الكاش صعب تحصيلها.', 'A cash commission is hard to collect.')}>
                <div className="gz-two">
                    <div>
                        <p className="gz-body">{t(l('في الصيانة، أغلب الفلوس بتتحرك كاش بين العميل والفني. لو المنصة أخدت عمولة بس، هتضيع نصها في التحصيل والمتابعة. عشان كده الأساس اشتراك شهري للفني على نظام إدارة الطلبات والمخزون والفواتير، والعمولة تبقى اختيارية على الطلبات اللي بتتدفع على الموقع.', 'In repair, most money moves as cash between the customer and the technician. A commission-only platform would lose half of it to collection and follow-up. So the base is a monthly subscription for the technician to the requests, stock and invoice system, and commission stays optional on the orders paid on the site.'))}</p>
                        <p className="gz-body">{t(l('الترتيب الممول للمحلات والاشتراك السنوي للعميل بيجوا بعد كده، لما يبقى في طلبات كفاية.', 'Paid placement for shops and the annual customer plan come later, once there are enough requests.'))}</p>
                    </div>
                    <div className="gz-card is-panel">
                        <p className="gz-kicker">{t(l('حساب بسيط للبداية', 'A simple starting sum'))}</p>
                        <table className="gz-table">
                            <tbody>
                                <tr><td>{t(l('20 فني × 350 جنيه', '20 technicians × 350 EGP'))}</td><td className="is-num">7,000</td></tr>
                                <tr><td>{t(l('5 محلات × 600 جنيه', '5 shops × 600 EGP'))}</td><td className="is-num">3,000</td></tr>
                                <tr><td>{t(l('عمولة 10% على 40 إصلاح × 1,200 جنيه', '10% on 40 repairs × 1,200 EGP'))}</td><td className="is-num">4,800</td></tr>
                                <tr><td><b>{t(l('الإجمالي الشهري', 'Monthly total'))}</b></td><td className="is-num"><b>14,800</b></td></tr>
                            </tbody>
                        </table>
                        <p className="gz-small">{t(l('أرقام تقديرية للعرض، مش توقعات.', 'Illustrative numbers for this presentation, not a forecast.'))}</p>
                    </div>
                </div>
            </Section>

            <Section num="02" label={l('الضمان', 'The warranty')} title={l('الضمان جزء من السعر، مش إضافة.', 'The warranty is part of the price, not an extra.')}>
                <div className="gz-grid is-3">
                    <div className="gz-card">
                        <p className="gz-kicker">3 {t(l('شهور', 'months'))}</p>
                        <p className="gz-body">{t(l('ضمان على الإصلاح والقطعة المستخدمة، مكتوب في الطلب ومربوط برقم الجهاز.', 'A warranty on the work and the part used, written on the request and tied to the device code.'))}</p>
                    </div>
                    <div className="gz-card">
                        <p className="gz-kicker">{t(l('تذكير قبل الانتهاء', 'A reminder before it ends'))}</p>
                        <p className="gz-body">{t(l('رسالة قبل نهاية الضمان بأسبوع، وفرصة للفحص المجاني مرة تانية.', 'A message a week before the warranty ends, with a free check-up.'))}</p>
                    </div>
                    <div className="gz-card">
                        <p className="gz-kicker">{t(l('سجل الجهاز', 'Device history'))}</p>
                        <p className="gz-body">{t(l('كل إصلاح بيتسجل على الجهاز، يبان للفني اللي جاي والعميل.', 'Every repair is recorded against the device, visible to the next technician and the customer.'))}</p>
                    </div>
                </div>
                <BtnLink to="/repair">{t(l('جرّب طلب صيانة', 'Try a repair request'))}</BtnLink>
            </Section>
        </div>
    );
}
